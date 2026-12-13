# 2026-12-13 20:45 KST
# db/schema.sql 조립 스크립트. DB에 접속하지 않고, 읽기 전용 조회로 받아 둔 조각 파일만 이어 붙인다.
#   live-part-a.txt     실제 DB에서 뽑은 테이블, 제약, 인덱스, 권한, RLS, 정책 (-- @@ o=번호 로 나뉨)
#   live-functions.json 실제 DB의 함수 머리, 권한 받는 역할, 본문 해시
#   live-bodies.txt     실제 DB의 함수 본문 (-- @@ fn=이름 으로 나뉨). norm_ws만 \uXXXX 이스케이프 형태
# 사용법: python tests/schema/build-schema.py
import hashlib
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE.parent.parent / "db" / "schema.sql"

HEADER = """-- 2026-12-13 20:40 KST
-- db/schema.sql: 퀴즈 대회 앱(qz_)의 DB 정의. 테이블, 제약, 인덱스, RLS, 정책, 함수, 권한.
--
-- 만든 방법: 실제 Supabase DB(마감 판이 쓰는 DB)에서 읽기 전용 조회(select)로 현재 정의를 뽑아 이었다.
--            db/migrations/001~007을 이어 붙인 것과는 비교만 했고, 이 파일에 섞지 않았다.
-- 들어간 것: public.qz_ 로 시작하는 테이블 7개와 qz_ 함수 15개, qz_private 스키마와 그 안의 함수 6개.
-- 안 들어간 것:
--   * 실제 데이터 행(INSERT, COPY 없음). 계정, 비밀 값, 키도 없음.
--   * 이 Supabase를 같이 쓰는 다른 앱(장보기)의 테이블, 함수, 권한.
--   * alter default privileges for role postgres revoke execute on functions from public;
--     (db/migrations/001_tables.sql 11줄). qz_ 이름이 아니라 DB 전체의 기본 권한을 바꾸는 문장이라 뺐다.
--     이 파일은 qz_ 함수마다 revoke all ... from public, anon, authenticated, service_role 을 따로 쓴다.
-- 표기: 같은 문장이 DB 버전마다 달라지는 것은 아래처럼 맞췄다.
--   * 테이블 권한 service_role 은 DB가 돌려준 권한 목록 대신 grant all 로 썼다(PG 17의 MAINTAIN 권한이 낮은 버전에서 막히지 않게).
--   * 문항 근거 비교에 쓰는 qz_private.norm_ws 의 보이지 않는 문자 모음은 문자 그대로가 아니라 \\uXXXX 로 썼다.
--   * 다른 테이블을 가리키는 이름은 public. 을 붙였다.
-- 순서: 스키마, 테이블, 제약, 인덱스, RLS 켜기, 함수와 함수 권한, 테이블 권한, 정책.
-- 주의: 이 파일을 지금 쓰는 Supabase DB에 다시 실행하지 않는다(이미 있는 객체와 부딪힌다).

"""


def segments(path, key):
    text = path.read_text(encoding="utf-8")
    parts = re.split(r"^-- @@ " + key + r"=(\S+)\n", text, flags=re.M)
    # parts: ['', name1, body1, name2, body2, ...]
    return {parts[i]: parts[i + 1] for i in range(1, len(parts), 2)}


def qualify(s):
    s = s.replace("REFERENCES qz_", "REFERENCES public.qz_")
    s = s.replace("q qz_questions", "q public.qz_questions")
    s = s.replace("RETURNS qz_contests", "RETURNS public.qz_contests")
    return s


def main():
    parts = segments(HERE / "live-part-a.txt", "o")
    by_o = {int(k): v for k, v in parts.items()}
    funcs = json.loads((HERE / "live-functions.json").read_text(encoding="utf-8"))
    bodies = segments(HERE / "live-bodies.txt", "fn")

    names = [f["fn"] for f in funcs]
    if sorted(names) != sorted(bodies):
        sys.exit("함수 목록이 다름: " + str(set(names) ^ set(bodies)))

    out = [HEADER]

    def emit(lo, hi):
        for o in sorted(by_o):
            if lo <= o <= hi:
                s = by_o[o]
                s = re.sub(
                    r"grant DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table (\S+) to service_role;",
                    r"grant all on table \1 to service_role;",
                    s,
                )
                out.append(qualify(s))

    emit(10, 10)
    out.append("revoke all on schema qz_private from public, anon, authenticated, service_role;")
    emit(101, 107)
    emit(201, 235)
    emit(301, 304)
    emit(601, 607)

    mismatch = []
    for f in funcs:
        body = bodies[f["fn"]]
        # 받아 둔 본문(문자 그대로)이 실제 DB의 본문과 같은지 해시와 길이로 확인한다.
        if hashlib.md5(body.encode("utf-8")).hexdigest() != f["body_md5"] or len(body) != f["body_len"]:
            mismatch.append(f["fn"])
        if f["fn"] == "qz_private.norm_ws":
            # 보이지 않는 문자는 눈으로 검토할 수 없으므로 ASCII가 아닌 글자를 \uXXXX 로 바꿔 쓴다.
            body = "".join(c if ord(c) < 128 else "\\u%04X" % ord(c) for c in body)
        header = qualify(f["header"])
        sig = qualify(f["fn"] + "(" + f["idargs"] + ")")
        out.append(header + "AS $function$" + body + "$function$;")
        out.append(f"revoke all on function {sig} from public, anon, authenticated, service_role;")
        for g in [x for x in f["grantees"].split(",") if x]:
            out.append(f"grant execute on function {sig} to {g};")
    if mismatch:
        sys.exit("본문 해시가 실제 DB와 다름: " + ", ".join(mismatch))

    emit(501, 507)
    emit(701, 707)

    text = HEADER + "\n\n".join(x.rstrip("\n") for x in out[1:]) + "\n"
    OUT.parent.mkdir(exist_ok=True)
    with open(OUT, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(text)
    print("wrote", OUT, "lines:", text.count("\n"))


main()
