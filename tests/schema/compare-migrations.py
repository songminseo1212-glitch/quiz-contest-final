# 2026-12-13 20:45 KST
# db/migrations/001~007 을 차례로 이어 읽은 결과와 db/schema.sql 을 비교해 차이만 보고한다.
# 파일만 읽는다(DB 접속 없음). 차이를 고치지 않는다.
# 사용법: python -I tests/schema/compare-migrations.py
import difflib
import importlib.util
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
spec = importlib.util.spec_from_file_location("verify_schema", Path(__file__).with_name("verify-schema.py"))
vs = importlib.util.module_from_spec(spec)
spec.loader.exec_module(vs)

TYPE = {"timestamptz": "timestamp with time zone", "int": "integer", "int4": "integer"}
KW = {"not", "null", "default", "primary", "references", "check", "unique", "constraint", "generated"}
diffs = []


def diff(msg):
    diffs.append(msg)
    print("차이:", msg)


def top_commas(s):
    parts, depth, cur, i = [], 0, [], 0
    while i < len(s):
        c = s[i]
        if c == "'":
            j = s.index("'", i + 1)
            cur.append(s[i : j + 1])
            i = j + 1
            continue
        if c == "(":
            depth += 1
        elif c == ")":
            depth -= 1
        if c == "," and depth == 0:
            parts.append("".join(cur).strip())
            cur = []
        else:
            cur.append(c)
        i += 1
    if "".join(cur).strip():
        parts.append("".join(cur).strip())
    return parts


def strip_comments(s):
    return re.sub(r"--[^\n]*", "", s)


# ---------- 마이그레이션 읽기 ----------
files = sorted((ROOT / "db" / "migrations").glob("*.sql"))
print("== 마이그레이션 파일(이어 붙인 순서) ==")
mig_stmts = []
total = 0
for f in files:
    t = f.read_text(encoding="utf-8")
    n = t.count("\n")
    total += n
    print(f"{f.name}: {n}줄")
    mig_stmts += vs.split_statements(t)
print("합계:", total, "줄, 문장", len(mig_stmts), "개")
print()

M = {"tables": {}, "cons": Counter(), "con_names": set(), "idx": set(), "pol": {}, "rls": set(), "fn": {}, "fnacl": defaultdict(set), "tacl": defaultdict(set), "other": []}
for s in mig_stmts:
    one = re.sub(r"\s+", " ", s).strip()
    low = one.lower()
    if low.startswith("create table"):
        m = re.match(r"create table public\.(\w+) \(", one, re.I)
        t = m.group(1)
        body = s[s.index("(") + 1 : s.rindex(")")]
        cols = {}
        for item in top_commas(strip_comments(body)):
            it = re.sub(r"\s+", " ", item).strip()
            il = it.lower()
            if il.startswith("constraint "):
                m2 = re.match(r"constraint (\w+) (primary key|unique|check|foreign key)", il)
                M["con_names"].add((t, m2.group(1)))
                M["cons"][(t, {"primary key": "p", "unique": "u", "check": "c", "foreign key": "f"}[m2.group(2)])] += 1
            elif il.startswith(("primary key", "unique", "check", "foreign key")):
                M["cons"][(t, {"primary": "p", "unique": "u", "check": "c", "foreign": "f"}[il.split(" ")[0]])] += 1
            else:
                toks = it.split(" ")
                name = toks[0].strip('"')
                ty = []
                for tk in toks[1:]:
                    if tk.lower() in KW:
                        break
                    ty.append(tk)
                typ = " ".join(ty)
                typ = TYPE.get(typ, typ)
                nn = 1 if ("not null" in il or "primary key" in il) else 0
                cols[name] = (typ, nn)
                if "primary key" in il:
                    M["cons"][(t, "p")] += 1
                if " references " in il:
                    M["cons"][(t, "f")] += 1
                if re.search(r"\bcheck\s*\(", il):
                    M["cons"][(t, "c")] += 1
                if re.search(r"\bunique\b", il):
                    M["cons"][(t, "u")] += 1
        M["tables"][t] = cols
    elif low.startswith("create index"):
        m = re.match(r"create index (\w+) on public\.(\w+)", one, re.I)
        M["idx"].add((m.group(1), m.group(2)))
    elif low.startswith("alter table") and "enable row level security" in low:
        M["rls"].add(re.match(r"alter table public\.(\w+)", one, re.I).group(1))
    elif low.startswith("create policy"):
        m = re.match(r"create policy (\w+) on public\.(\w+) for (\w+) to ([\w, ]+?) using", one, re.I)
        cmd = {"select": "r", "insert": "a", "update": "w", "delete": "d", "all": "*"}[m.group(3).lower()]
        M["pol"][(m.group(2), m.group(1))] = (cmd, ",".join(sorted(x.strip() for x in m.group(4).split(","))))
    elif low.startswith("create function") or low.startswith("create or replace function"):
        m = re.match(r"create (?:or replace )?function ([\w.]+)\((.*?)\) returns ", s.replace("\n", " "), re.I)
        name = m.group(1)
        tag = re.search(r"\$(\w*)\$", s).group(0)
        b0 = s.index(tag) + len(tag)
        body = s[b0 : s.rindex(tag)]
        head = s[: s.index(tag)].lower()
        lang = re.search(r"language (\w+)", head).group(1)
        vol = "s" if re.search(r"\bstable\b", head) else ("i" if re.search(r"\bimmutable\b", head) else "v")
        sec = 1 if "security definer" in head else 0
        M["fn"][name] = {"lang": lang, "vol": vol, "sec": sec, "body": body}
    elif low.startswith("grant execute on function"):
        m = re.match(r"grant execute on function ([\w.]+)\(.*?\) to ([\w, ]+)", one, re.I)
        for r in m.group(2).split(","):
            M["fnacl"][m.group(1)].add(r.strip())
    elif low.startswith("revoke execute on function"):
        m = re.match(r"revoke execute on function ([\w.]+)\(.*?\) from ([\w, ]+)", one, re.I)
        for r in m.group(2).split(","):
            M["fnacl"][m.group(1)].discard(r.strip())
    elif re.match(r"grant (.+?) on table (.+?) to ([\w, ]+)", one, re.I):
        m = re.match(r"grant (.+?) on table (.+?) to ([\w, ]+)", one, re.I)
        privs = ",".join(sorted(p.strip().upper() for p in m.group(1).split(",")))
        for tb in m.group(2).split(","):
            for r in m.group(3).split(","):
                M["tacl"][(tb.strip().replace("public.", ""), r.strip())].add(privs)
    elif not low.startswith(("revoke all on table", "revoke all on schema")):
        M["other"].append(one[:100])

# ---------- schema.sql 읽기 ----------
L, stmts, funcs = vs.parse()
S_tables = {}
for l in L:
    if l.startswith("COL "):
        m = re.match(r"COL public\.(\w+)\.(\w+) (.+) (\d)$", l)
        S_tables.setdefault(m.group(1), {})[m.group(2)] = (m.group(3), int(m.group(4)))
S_cons = Counter()
S_con_names = set()
for l in L:
    if l.startswith("CON "):
        m = re.match(r"CON public\.(\w+)\.(\w+) (\w)$", l)
        S_cons[(m.group(1), m.group(3))] += 1
        S_con_names.add((m.group(1), m.group(2)))
S_idx = {(m.group(1), m.group(2)) for l in L for m in [re.match(r"IDX public\.(\w+) (\w+)$", l)] if m}
S_rls = {re.match(r"RLS public\.(\w+)", l).group(1) for l in L if l.startswith("RLS ")}
S_pol = {}
for l in L:
    if l.startswith("POL "):
        m = re.match(r"POL public\.(\w+)\.(\w+) (\S+) (\S+)$", l)
        S_pol[(m.group(1), m.group(2))] = (m.group(3), m.group(4))

print("== 테이블과 열 ==")
print("마이그레이션 테이블:", len(M["tables"]), " schema.sql 테이블:", len(S_tables))
for t in sorted(set(M["tables"]) | set(S_tables)):
    if t not in M["tables"] or t not in S_tables:
        diff(f"테이블 {t}: {'schema.sql에만' if t in S_tables else '마이그레이션에만'} 있음")
        continue
    a, b = M["tables"][t], S_tables[t]
    for c in sorted(set(a) | set(b)):
        if c not in a or c not in b:
            diff(f"열 {t}.{c}: {'schema.sql에만' if c in b else '마이그레이션에만'} 있음")
        elif a[c] != b[c]:
            diff(f"열 {t}.{c}: 마이그레이션 {a[c]} / schema.sql {b[c]} (형, not null)")
print("열 수 합계: 마이그레이션", sum(len(v) for v in M["tables"].values()), " schema.sql", sum(len(v) for v in S_tables.values()))
print()
print("== 제약 개수(테이블, 종류별) ==")
for k in sorted(set(M["cons"]) | set(S_cons)):
    if M["cons"][k] != S_cons[k]:
        diff(f"제약 {k[0]} {k[1]}: 마이그레이션 {M['cons'][k]}개 / schema.sql {S_cons[k]}개")
print("제약 합계: 마이그레이션", sum(M["cons"].values()), " schema.sql", sum(S_cons.values()))
miss = sorted(n for n in M["con_names"] if n not in S_con_names)
print("마이그레이션에서 이름을 붙인 제약:", len(M["con_names"]), "개, schema.sql에 같은 이름이 없는 것:", miss or "없음")
print()
print("== 인덱스 ==")
print("마이그레이션", len(M["idx"]), " schema.sql", len(S_idx), " 다른 것:", sorted(M["idx"] ^ S_idx) or "없음")
if M["idx"] ^ S_idx:
    diff("인덱스 목록이 다름")
print()
print("== RLS 켠 테이블 ==")
print("마이그레이션", len(M["rls"]), " schema.sql", len(S_rls), " 다른 것:", sorted(M["rls"] ^ S_rls) or "없음")
if M["rls"] ^ S_rls:
    diff("RLS 목록이 다름")
print()
print("== 정책(이름, 명령, 역할) ==")
print("마이그레이션", len(M["pol"]), " schema.sql", len(S_pol))
for k in sorted(set(M["pol"]) | set(S_pol)):
    if M["pol"].get(k) != S_pol.get(k):
        diff(f"정책 {k}: 마이그레이션 {M['pol'].get(k)} / schema.sql {S_pol.get(k)}")
print()
print("== 함수(최종 정의: 같은 이름이면 뒤 마이그레이션이 이김) ==")
S_fn = {}
for sig in funcs:
    S_fn[sig.split("(")[0]] = sig
text = vs.TEXT
for name in sorted(set(M["fn"]) | set(S_fn)):
    if name not in M["fn"] or name not in S_fn:
        diff(f"함수 {name}: {'schema.sql에만' if name in S_fn else '마이그레이션에만'} 있음")
        continue
    a = M["fn"][name]
    m = re.search(r"CREATE OR REPLACE FUNCTION " + re.escape(name) + r"\(.*?\nAS \$function\$(.*?)\$function\$;", text, re.S)
    sbody = vs.unescape_u(m.group(1))
    head = re.search(r"CREATE OR REPLACE FUNCTION " + re.escape(name) + r"\(.*?\nAS \$function\$", text, re.S).group(0)
    sattr = (re.search(r"LANGUAGE (\w+)", head).group(1), "s" if "STABLE" in head else ("i" if "IMMUTABLE" in head else "v"), 1 if "SECURITY DEFINER" in head else 0)
    mattr = (a["lang"], a["vol"], a["sec"])
    same_body = a["body"] == sbody
    if not same_body:
        diff(f"함수 {name}: 본문이 다름(마이그레이션 {len(a['body'])}자 / schema.sql {len(sbody)}자)")
        for dl in difflib.unified_diff(a["body"].split("\n"), sbody.split("\n"), lineterm="", n=1):
            if not dl.startswith(("---", "+++")):
                print("    ", dl, " (맨 앞 - 는 마이그레이션에만, + 는 schema.sql에만 있는 줄)" if dl.startswith(("-", "+")) else "")
        code_a = "\n".join(l for l in a["body"].split("\n") if not l.strip().startswith("--"))
        code_b = "\n".join(l for l in sbody.split("\n") if not l.strip().startswith("--"))
        print("     주석 줄을 뺀 실행 코드가 같은가:", code_a == code_b)
    if mattr != sattr:
        diff(f"함수 {name}: 속성(언어, 변동성, security definer) 마이그레이션 {mattr} / schema.sql {sattr}")
print("함수 수: 마이그레이션", len(M["fn"]), " schema.sql", len(S_fn), " 본문까지 같은 함수:", sum(1 for n in M["fn"] if n in S_fn and M["fn"][n]["body"] == vs.unescape_u(re.search(r"CREATE OR REPLACE FUNCTION " + re.escape(n) + r"\(.*?\nAS \$function\$(.*?)\$function\$;", text, re.S).group(1))))
print()
print("== 함수 실행 권한(postgres 제외) ==")
for name in sorted(S_fn):
    sg = set(funcs[S_fn[name]]["grants"])
    mg = M["fnacl"].get(name, set())
    if sg != mg:
        diff(f"함수 권한 {name}: 마이그레이션 {sorted(mg)} / schema.sql {sorted(sg)}")
print("비교한 함수:", len(S_fn))
print()
print("== 테이블 권한 ==")
S_tacl = {}
for l in L:
    if l.startswith("TACL "):
        m = re.match(r"TACL public\.(\w+) (\w+) (.+)$", l)
        S_tacl[(m.group(1), m.group(2))] = m.group(3)
for k in sorted(set(M["tacl"]) | set(S_tacl)):
    a = ",".join(sorted(M["tacl"].get(k, []))) or "-"
    b = S_tacl.get(k, "-")
    if a != b:
        diff(f"테이블 권한 {k[0]} {k[1]}: 마이그레이션 {a} / schema.sql(실제 DB) {b}")
print()
print("== 마이그레이션에 있고 schema.sql 에 옮기지 않은 문장 ==")
print("alter default privileges ... (001 11줄): 의도적으로 뺌(DB 전체 기본 권한).")
print("그 밖에 분류되지 않은 문장:", M["other"] or "없음")
print()
print(f"차이 합계: {len(diffs)}건")
