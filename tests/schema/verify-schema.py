# 2026-12-13 20:45 KST
# db/schema.sql 검사. 파일만 읽는다(DB에 접속하지 않음).
#   python -I tests/schema/verify-schema.py lines   -> 실제 DB 조회와 같은 형식의 줄과 md5(DB 쪽 값과 비교)
#   python -I tests/schema/verify-schema.py report  -> 문장 종류, 금지 문장, 이름 규칙, 비밀 값, 보이지 않는 문자 검사
import hashlib
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path

SCHEMA = Path(__file__).resolve().parent.parent.parent / "db" / "schema.sql"
TEXT = SCHEMA.read_text(encoding="utf-8")


def split_statements(text):
    """주석을 빼고 최상위 문장으로 나눈다. 작은따옴표, 큰따옴표, 달러 따옴표 안의 ; 는 무시한다."""
    stmts, buf, i, n = [], [], 0, len(text)
    while i < n:
        c = text[i]
        if text.startswith("--", i):
            j = text.find("\n", i)
            i = n if j < 0 else j
            continue
        if c == "'":
            j = i + 1
            while True:
                j = text.index("'", j)
                if text[j + 1 : j + 2] == "'":
                    j += 2
                    continue
                break
            buf.append(text[i : j + 1])
            i = j + 1
            continue
        if c == '"':
            j = text.index('"', i + 1)
            buf.append(text[i : j + 1])
            i = j + 1
            continue
        m = re.match(r"\$(\w*)\$", text[i:])
        if m:
            tag = m.group(0)
            j = text.index(tag, i + len(tag))
            buf.append(text[i : j + len(tag)])
            i = j + len(tag)
            continue
        if c == ";":
            s = "".join(buf).strip()
            if s:
                stmts.append(s)
            buf = []
            i += 1
            continue
        buf.append(c)
        i += 1
    rest = "".join(buf).strip()
    if rest:
        stmts.append(rest)
    return stmts


def args_norm(a):
    return a.replace("public.", "")


def unescape_u(s):
    return re.sub(r"\\u([0-9A-Fa-f]{4})", lambda m: chr(int(m.group(1), 16)), s)


def parse():
    stmts = split_statements(TEXT)
    L = []
    funcs = {}
    for s in stmts:
        one = re.sub(r"\s+", " ", s)
        if one.lower().startswith("create schema"):
            m = re.match(r"create schema if not exists (\w+)", one, re.I)
            L.append(f"SCHEMA {m.group(1)}")
        elif one.lower().startswith("create table"):
            m = re.match(r"create table public\.(\w+) \(", one, re.I)
            t = m.group(1)
            L.append(f"TABLE public.{t}")
            body = s[s.index("(") + 1 : s.rindex(")")]
            for line in body.split("\n"):
                line = line.strip().rstrip(",")
                if not line:
                    continue
                nn = 0
                if line.endswith(" not null"):
                    nn, line = 1, line[: -len(" not null")]
                if " default " in line:
                    line = line.split(" default ")[0]
                name, typ = line.split(" ", 1)
                name = name.strip('"')
                L.append(f"COL public.{t}.{name} {typ.strip()} {nn}")
        elif one.lower().startswith("alter table only"):
            m = re.match(r"alter table only public\.(\w+) add constraint (\w+) (PRIMARY KEY|UNIQUE|CHECK|FOREIGN KEY)", one)
            ct = {"PRIMARY KEY": "p", "UNIQUE": "u", "CHECK": "c", "FOREIGN KEY": "f"}[m.group(3)]
            L.append(f"CON public.{m.group(1)}.{m.group(2)} {ct}")
        elif one.lower().startswith("create index"):
            m = re.match(r"create index (\w+) on public\.(\w+)", one, re.I)
            L.append(f"IDX public.{m.group(1)} {m.group(2)}")
        elif one.lower().startswith("alter table public.") and "enable row level security" in one:
            m = re.match(r"alter table public\.(\w+) enable row level security", one)
            L.append(f"RLS public.{m.group(1)} 1")
        elif one.lower().startswith("create policy"):
            m = re.match(r"create policy (\w+) on public\.(\w+) as permissive for (\w+) to ([\w, ]+?) using", one)
            cmd = {"select": "r", "insert": "a", "update": "w", "delete": "d", "all": "*"}[m.group(3)]
            roles = ",".join(sorted(r.strip() for r in m.group(4).split(",")))
            L.append(f"POL public.{m.group(2)}.{m.group(1)} {cmd} {roles}")
        elif one.lower().startswith("create or replace function"):
            m = re.match(r"CREATE OR REPLACE FUNCTION (\S+?)\((.*?)\) RETURNS .*? LANGUAGE (\w+) (.*?) SET search_path", one)
            name, args, lang, mid = m.group(1), args_norm(m.group(2)), m.group(3), m.group(4)
            sig = f"{name}({args})"
            sec = 1 if "SECURITY DEFINER" in mid else 0
            vol = "s" if "STABLE" in mid else ("i" if "IMMUTABLE" in mid else "v")
            b0 = s.index("$function$") + len("$function$")
            body = s[b0 : s.rindex("$function$")]
            if name == "qz_private.norm_ws":
                body = unescape_u(body)
            funcs[sig] = {"grants": []}
            L.append(f"FN {sig} {sec} {vol} {lang}")
            L.append(f"BODY {sig} {hashlib.md5(body.encode('utf-8')).hexdigest()}")
        elif one.lower().startswith("grant execute on function"):
            m = re.match(r"grant execute on function (\S+?)\((.*)\) to (\w+)", one, re.I)
            funcs[f"{m.group(1)}({args_norm(m.group(2))})"]["grants"].append(m.group(3))
    # 함수 권한, 테이블 권한
    for sig, v in funcs.items():
        L.append(f"FNACL {sig} {','.join(sorted(v['grants'])) or '-'}")
    tacl = {}
    for s in stmts:
        one = re.sub(r"\s+", " ", s)
        m = re.match(r"grant (.+?) on table public\.(\w+) to (\w+)", one, re.I)
        if m:
            privs = m.group(1).upper()
            privs = "ALL" if privs == "ALL" else ",".join(sorted(p.strip() for p in privs.split(",")))
            tacl.setdefault((m.group(2), m.group(3)), []).append(privs)
    for (t, r), pv in tacl.items():
        L.append(f"TACL public.{t} {r} {','.join(sorted(pv))}")
    # qz_private 스키마 권한: grant usage 없음 -> "-"
    has_schema_grant = any(re.match(r"grant .* on schema", re.sub(r"\s+", " ", s), re.I) for s in stmts)
    L.append(f"SACL qz_private {'(grant 있음)' if has_schema_grant else '-'}")
    return sorted(set(L)), stmts, funcs


def mode_lines():
    L, _, _ = parse()
    blob = "\n".join(L)
    print(blob)
    print("--- lines:", len(L))
    print("--- md5:", hashlib.md5(blob.encode("utf-8")).hexdigest())


def mode_report():
    L, stmts, funcs = parse()
    print("== 파일 ==")
    print("db/schema.sql 줄 수:", TEXT.count("\n"), " 바이트:", len(TEXT.encode("utf-8")), " CRLF 있음:", "\r" in TEXT)
    print()
    print("== 최상위 문장 종류(주석 뺀 문장 앞 두 단어) ==")
    kinds = Counter(" ".join(re.sub(r"\s+", " ", s).lower().split(" ")[:2]) for s in stmts)
    for k, v in sorted(kinds.items()):
        print(f"{v:4d}  {k}")
    print("합계:", sum(kinds.values()))
    print()
    allowed = {"create schema", "create table", "alter table", "create index", "create or", "grant execute", "revoke all", "grant select", "grant all", "create policy"}
    bad = [k for k in kinds if k not in allowed]
    print("허용 목록 밖 문장 종류:", bad or "없음")
    forbid = re.compile(r"^(insert|copy|update|delete|select|truncate|drop|alter default|set|create extension|create trigger|create type)\b", re.I)
    hits = [re.sub(r"\s+", " ", s)[:60] for s in stmts if forbid.match(s.strip())]
    print("최상위 insert, copy, update, delete, select, truncate, drop, alter default privileges, set, create extension, trigger, type:", hits or "0개")
    print("전체 텍스트에 'alter default privileges' 가 들어간 곳(주석 포함):", [i + 1 for i, l in enumerate(TEXT.split("\n")) if "alter default privileges" in l.lower()])
    print()
    print("== 함수 본문 안의 insert into (코드이고 데이터 아님) ==")
    for m in re.finditer(r"insert into ([\w.]+)", TEXT, re.I):
        pass
    print("개수:", len(re.findall(r"insert into", TEXT, re.I)), " 대상:", sorted(set(re.findall(r"insert into ([\w.]+)", TEXT, re.I))))
    print()
    print("== 이름 규칙 ==")
    tables = re.findall(r"^create table public\.(\w+)", TEXT, re.M)
    print("만드는 테이블:", tables, " 모두 qz_로 시작:", all(t.startswith("qz_") for t in tables))
    fnames = re.findall(r"CREATE OR REPLACE FUNCTION (\S+?)\(", TEXT)
    print("만드는 함수:", len(fnames), " 모두 public.qz_ 또는 qz_private. 로 시작:", all(f.startswith("public.qz_") or f.startswith("qz_private.") for f in fnames))
    body_text = re.sub(r"^--.*$", "", TEXT, flags=re.M)
    refs = Counter(re.findall(r"\b(public|auth|qz_private|pg_catalog|extensions|storage|vault|net|realtime|supabase_\w+)\.(\w+)", body_text))
    nonqz = {k: v for k, v in refs.items() if not k[1].startswith("qz_")}
    print("스키마가 붙은 이름 가운데 qz_로 시작하지 않는 것:", nonqz or "없음")
    other = [m for m in re.findall(r"\bpublic\.(\w+)", body_text) if not m.startswith("qz_")]
    print("public. 다음에 qz_ 아닌 이름:", other or "없음")
    print("장보기 테이블 이름(shop_)이 들어갔는가:", "shop_" in TEXT)
    print()
    print("== qz_ 함수마다 revoke 가 있는가 ==")
    revs = set()
    for s in stmts:
        one = re.sub(r"\s+", " ", s)
        m = re.match(r"revoke all on function (\S+?)\((.*)\) from (.+)", one, re.I)
        if m:
            revs.add((f"{m.group(1)}({args_norm(m.group(2))})", m.group(3)))
    for sig in sorted(funcs):
        r = [x for x in revs if x[0] == sig]
        grants = ",".join(sorted(funcs[sig]["grants"])) or "-"
        print(f"{'revoke 있음' if r else 'revoke 없음':10s} {sig.split('(')[0]:36s} from {r[0][1] if r else '-'} | 실행 권한 받는 역할: {grants}")
    print("revoke 없는 함수 수:", sum(1 for s in funcs if not [x for x in revs if x[0] == s]), "/", len(funcs))
    print()
    print("== 비밀 값, 개인정보 패턴 ==")
    pats = {
        "eyJ (JWT 머리)": r"eyJ",
        "sk-or- (OpenRouter 키)": r"sk-or-",
        "sb_secret_ / sb_publishable_": r"sb_(secret|publishable)_",
        "ghp_ / github_pat_": r"(ghp_|github_pat_)",
        "AKIA (AWS)": r"AKIA[0-9A-Z]{8}",
        "이메일 모양": r"[\w.+-]+@[\w-]+\.[\w.-]+",
        "example.test": r"example\.test",
        "postgres:// 접속 문자열": r"postgres(ql)?://",
        "password 글자": r"password|passwd|비밀번호",
        "uuid 값(고정 id)": r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}",
    }
    for k, p in pats.items():
        found = re.findall(p, TEXT, re.I)
        extra = ""
        if k.startswith("password") and found:
            extra = "  줄: " + str([i + 1 for i, l in enumerate(TEXT.split("\n")) if re.search(p, l, re.I)])
        print(f"{len(found):3d}  {k}{extra}")
    at_lines = [i + 1 for i, l in enumerate(TEXT.split("\n")) if "@" in l]
    print("'@' 가 들어간 줄:", at_lines)
    for i in at_lines:
        print(f"   {i}: {TEXT.split(chr(10))[i - 1].strip()[:90]}")
    print()
    print("== 보이지 않는 문자, 제어 문자 ==")
    odd = []
    for i, ch in enumerate(TEXT):
        cat = unicodedata.category(ch)
        if cat in ("Cf", "Cc", "Co", "Cs", "Zl", "Zp") and ch not in "\n":
            odd.append((hex(ord(ch)), TEXT.count("\n", 0, i) + 1))
        elif ch in "ㅤᅟᅠﾠ­͏؜឴឵" or (0xFE00 <= ord(ch) <= 0xFE0F):
            odd.append((hex(ord(ch)), TEXT.count("\n", 0, i) + 1))
    print("개수:", len(odd), " 위치:", odd[:10] or "없음")
    print("\\u 이스케이프가 들어간 줄:", [i + 1 for i, l in enumerate(TEXT.split("\n")) if re.search(r"\\u[0-9A-Fa-f]{4}", l)])
    print()
    print("== 객체별 개수 요약(schema.sql 해석 결과) ==")
    c = Counter(l.split(" ")[0] for l in L)
    names = {
        "SCHEMA": "스키마",
        "TABLE": "테이블",
        "COL": "열",
        "CON": "제약",
        "IDX": "인덱스(제약에 딸린 것 제외)",
        "RLS": "RLS 켠 테이블",
        "POL": "정책",
        "FN": "함수",
        "BODY": "함수 본문",
        "FNACL": "함수 실행 권한 줄",
        "TACL": "테이블 권한(테이블, 역할 쌍)",
        "SACL": "스키마 권한 줄",
    }
    for k, v in names.items():
        print(f"{c[k]:4d}  {v}")
    cons = Counter(l.split(" ")[2] for l in L if l.startswith("CON "))
    print("제약 종류:", dict(cons), "(p 기본키, u 유일, c 검사, f 외래키)")
    fn_by = Counter(re.match(r"FN (\w+)\.", l).group(1) for l in L if l.startswith("FN "))
    print("함수 스키마별:", dict(fn_by))


def mode_defs():
    """제약, 정책, 인덱스, 열 기본값의 정의 문장을 실제 DB(pg_get_*def, pg_get_expr)와 같은 형식으로 뽑는다."""
    stmts = split_statements(TEXT)
    D = []
    for s in stmts:
        one = re.sub(r"\s+", " ", s)
        if one.lower().startswith("alter table only"):
            m = re.match(r"alter table only public\.(\w+) add constraint (\w+) (.*)$", s, re.S)
            D.append(f"CONDEF {m.group(1)}.{m.group(2)} {m.group(3).replace('REFERENCES public.', 'REFERENCES ')}")
        elif one.lower().startswith("create index"):
            D.append("IDXDEF " + s.strip())
        elif one.lower().startswith("create policy"):
            m = re.match(r"create policy (\w+) on public\.(\w+) .*?\n  using \((.*)\)$", s, re.S)
            D.append(f"POLDEF {m.group(2)}.{m.group(1)} {m.group(3)}")
        elif one.lower().startswith("create table"):
            t = re.match(r"create table public\.(\w+)", one, re.I).group(1)
            body = s[s.index("(") + 1 : s.rindex(")")]
            for line in body.split("\n"):
                line = line.strip().rstrip(",")
                if " default " in line:
                    nm = line.split(" ", 1)[0].strip('"')
                    d = line.split(" default ", 1)[1]
                    if d.endswith(" not null"):
                        d = d[: -len(" not null")]
                    D.append(f"COLDEF {t}.{nm} {d}")
    D = sorted(set(D))
    blob = "\n".join(D)
    print(blob)
    print("--- lines:", len(D))
    print("--- md5:", hashlib.md5(blob.encode("utf-8")).hexdigest())


if __name__ == "__main__":
    {"lines": mode_lines, "report": mode_report, "defs": mode_defs}[sys.argv[1]]()
