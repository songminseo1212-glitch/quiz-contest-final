# 2026-12-13 19:47 KST
"""git 저장소의 모든 객체에서 비밀 값을 찾는다. 찾은 값은 절대 출력하지 않는다.

범위: 저장소에 있는 모든 객체(모든 브랜치, 태그, 지워진 파일의 옛 버전, 어느 ref에서도
닿지 않는 객체, 커밋 메시지, 태그 메시지, 파일 경로 이름).
출력: 종류, 개수, 처음 들어간 커밋(앞 7자리), 파일 경로, 값의 길이와 무작위 정도(엔트로피).
사용: python tests/secret-scan.py          (저장소 어디서든 실행 가능)
      python tests/secret-scan.py --ctx    (일반 의심 문자열 앞 20자를 가려서 함께 보임)
끝 코드: 비밀로 보이는 것이 있으면 1, 없으면 0.
.env.local의 값은 이 프로그램 안에서만 읽어 모든 객체에서 정확히 같은 값을 찾는 데 쓰고, 출력하지 않는다.
"""
import base64
import collections
import json
import math
import os
import re
import subprocess
import sys
import time
import urllib.parse

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SHOW_CTX = '--ctx' in sys.argv


def git(*args, inp=None):
    r = subprocess.run(['git', '-C', REPO, *args], input=inp, capture_output=True)
    if r.returncode != 0:
        sys.exit('git ' + ' '.join(args) + ' 실패: ' + r.stderr.decode('utf-8', 'replace')[:200])
    return r.stdout


def entropy(s):
    if not s:
        return 0.0
    c = collections.Counter(s)
    return -sum(n / len(s) * math.log2(n / len(s)) for n in c.values())


# ---------- 1. 모든 객체 모으기 ----------
rows = [l.split() for l in git('cat-file', '--batch-all-objects', '--batch-check').decode().splitlines()]
all_objs = {r[0]: r[1] for r in rows}
reach = set()
path_of = collections.defaultdict(set)
for line in git('rev-list', '--all', '--objects').decode('utf-8', 'replace').splitlines():
    parts = line.split(' ', 1)
    reach.add(parts[0])
    if len(parts) == 2:
        path_of[parts[0]].add(parts[1])
for line in git('reflog', '--all', '--format=%H').decode().split():
    pass  # reflog에만 남은 커밋도 all_objs에 있으므로 따로 처리하지 않는다.

want = [s for s, t in all_objs.items() if t in ('blob', 'commit', 'tag')]
out = git('cat-file', '--batch', inp=('\n'.join(want) + '\n').encode())
data = {}
i = 0
while i < len(out):
    j = out.index(b'\n', i)
    hdr = out[i:j].split()
    if hdr[-1] == b'missing':
        i = j + 1
        continue
    sha, typ, size = hdr[0].decode(), hdr[1].decode(), int(hdr[2])
    data[sha] = (typ, out[j + 1:j + 1 + size])
    i = j + 1 + size + 1

# 어느 커밋에서 들어왔는지
intro = collections.defaultdict(list)  # blob sha -> [(commit, path)]
cur = None
for line in git('log', '--all', '--raw', '--no-abbrev', '--root', '--no-renames', '--format=C %H').decode('utf-8', 'replace').splitlines():
    if line.startswith('C '):
        cur = line[2:]
    elif line.startswith(':') and cur:
        meta, _, path = line.partition('\t')
        f = meta.split()
        if len(f) >= 5 and not set(f[3]) <= {'0'}:
            intro[f[3]].append((cur, path))
head_blobs = {}
for line in git('ls-tree', '-r', 'HEAD').decode('utf-8', 'replace').splitlines():
    meta, _, path = line.partition('\t')
    head_blobs[meta.split()[2]] = path

commit_order = git('log', '--all', '--format=%H').decode().split()[::-1]  # 오래된 것 먼저


def where(sha):
    typ = data[sha][0]
    if typ == 'commit':
        return f'커밋 {sha[:7]}의 메시지'
    if typ == 'tag':
        return f'태그 객체 {sha[:7]}의 메시지'
    places = intro.get(sha, [])
    if not places:
        paths = sorted(path_of.get(sha, []))
        tag = '도달 가능' if sha in reach else '어느 ref에서도 닿지 않는 객체'
        return f'{tag}, 경로 {paths[:2]}'
    places.sort(key=lambda p: commit_order.index(p[0]) if p[0] in commit_order else 0)
    first = places[0]
    paths = sorted({p for _, p in places})
    now = 'HEAD에 있음' if sha in head_blobs else 'HEAD에는 없음(지워짐)'
    return f'처음 들어간 커밋 {first[0][:7]}, 경로 {paths[:3]}{"..." if len(paths) > 3 else ""}, 들어간 커밋 {len({c for c, _ in places})}개, {now}'


# ---------- 2. .env의 값을 읽어 정확히 같은 값 찾기(출력하지 않음) ----------
env_vals = {}
for name in sorted(os.listdir(REPO)):
    if name.startswith('.env') and os.path.isfile(os.path.join(REPO, name)):
        for line in open(os.path.join(REPO, name), encoding='utf-8', errors='replace'):
            line = line.strip()
            if not line or line.startswith('#') or '=' not in line:
                continue
            k, v = line.split('=', 1)
            v = v.strip().strip('"').strip("'")
            if v:
                env_vals[(name, k.strip())] = v

PUBLIC_KEY = re.compile(r'NEXT_PUBLIC_|PUBLISHABLE|ANON|_URL$|_MODEL$|^NODE_ENV$')
report_lines = []
problems = 0
print('== 범위')
types = collections.Counter(all_objs.values())
unreach = [s for s in all_objs if s not in reach and all_objs[s] in ('blob', 'commit', 'tag')]
print(f'  객체 {len(all_objs)}개 (커밋 {types["commit"]}, 파일 버전 {types["blob"]}, 폴더 {types["tree"]}, 태그 {types["tag"]})')
print(f'  어느 ref에서도 닿지 않는 커밋, 파일, 태그 객체: {len(unreach)}개 (이것도 검사함)')
print('  ref:', ' '.join(sorted(set(l.split()[-1] for l in git('for-each-ref').decode().splitlines()))))
bin_n = sum(1 for s, (t, d) in data.items() if t == 'blob' and b'\0' in d)
print(f'  내용을 검사한 객체 {len(data)}개 (그중 이진 파일 {bin_n}개는 이름 있는 패턴과 .env 값 찾기만 함)')

print('\n== .env 파일의 값과 같은 값이 저장소 기록에 있는가 (값 출력 없음)')
if not env_vals:
    print('  .env* 파일을 찾지 못함')
for (fname, key), val in env_vals.items():
    pub = bool(PUBLIC_KEY.search(key))
    if len(val) < 8:
        print(f'  {fname}:{key}: 값이 8자 미만이라 검사하지 않음(우연히 겹치기 쉬움)')
        continue
    variants = {val, json.dumps(val)[1:-1], urllib.parse.quote(val, safe=''), val.replace('\\', '\\\\')}
    vb = [v.encode() for v in variants if v]
    hits = [s for s, (t, d) in data.items() if any(v in d for v in vb)]
    kinds = collections.Counter(data[s][0] for s in hits)
    label = '공개 가능(공고가 내라고 한 값)' if pub else '비밀'
    print(f'  {fname}:{key} [{label}]: {len(hits)}개 객체에서 발견' + (f' ({dict(kinds)})' if hits else ''))
    for s in hits[:5]:
        print(f'      - {where(s)}')
        if not pub:
            problems += 1

# ---------- 3. 이름 있는 패턴 ----------
def jwt_info(tok):
    try:
        p = tok.split('.')[1]
        p += '=' * (-len(p) % 4)
        j = json.loads(base64.urlsafe_b64decode(p))
        exp = j.get('exp')
        state = ''
        if exp:
            state = '만료됨' if exp < time.time() else '아직 유효'
        return f"role={j.get('role', '없음')}, 사용자 id 있음={'sub' in j}, exp={'있음, ' + state if exp else '없음'}"
    except Exception:
        return '해석 못 함'


PLACE = re.compile(r'process\.env|\$\{|\$[A-Z_]{3,}|<[^>]*>|\[가림\]|\[[^\]]*\]|your|xxx|\.\.\.|example|placeholder|changeme|^\w+\(|^[a-z_]+\.[a-z_]+$|^\*+$|^/.*/[a-z]*$|[|\\]|^\[', re.I)
named = [
    ('JWT(eyJ로 시작, 점 2개)', re.compile(r'eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}'), 'jwt'),
    ('JWT 앞부분만(eyJ + 20자 이상, 점 없음)', re.compile(r'eyJ[A-Za-z0-9_-]{20,}(?![A-Za-z0-9_.-])'), 'len'),
    ('sb_secret_', re.compile(r'sb_secret_[A-Za-z0-9_-]*'), 'suffix'),
    ('sb_publishable_(공개 가능)', re.compile(r'sb_publishable_[A-Za-z0-9_-]*'), 'public'),
    ('sk-or-(오픈라우터)', re.compile(r'sk-or-[A-Za-z0-9_-]*'), 'suffix'),
    ('sk-ant-, sk-proj-, sk-(그 밖의 AI 키)', re.compile(r'sk-(?:ant|proj)-[A-Za-z0-9_-]{8,}|(?<![A-Za-z0-9-])sk-[A-Za-z0-9]{32,}'), 'len'),
    ('ghp_ gho_ ghu_ ghs_ ghr_', re.compile(r'\bgh[pousr]_[A-Za-z0-9]{8,}'), 'len'),
    ('github_pat_', re.compile(r'github_pat_[A-Za-z0-9_]{8,}'), 'len'),
    ('AWS, Google, Slack 키', re.compile(r'AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|xox[abprs]-[A-Za-z0-9-]{10,}'), 'len'),
    ('개인 키 블록', re.compile(r'-----BEGIN [A-Z ]*PRIVATE KEY-----'), 'none'),
    ('접속 문자열 scheme://사용자:비밀번호@', re.compile(r'\b([a-z][a-z0-9+.-]*)://([^\s/:@\'"<>]+):([^\s@\'"<>/]+)@([^\s/\'"<>]+)', re.I), 'url'),
    ('GitHub OAuth Client Secret(client_secret 이름 뒤 값)', re.compile(r'(?i)client[_-]?secret\W{0,6}[=:]\s*[\'"]?([A-Za-z0-9_-]{20,})'), 'len'),
    ('.env 줄 모양: 대문자이름(SECRET, PASSWORD, PW, TOKEN, KEY 포함)=값', re.compile(r'(?m)^[ \t>-]*(?:export )?[A-Z][A-Z0-9_]*(?:SECRET|PASSWORD|PW|TOKEN|KEY)[A-Z0-9_]*[ \t]*=[ \t]*[\'"]?([^\s\'"#]{6,})'), 'assign'),
    ('GRADER_PW_ 대입', re.compile(r'GRADER_PW_[A-Z0-9_]*\s*[=:]\s*[\'"]?([^\s\'",;]+)'), 'assign'),
    ('TEST_USER_PASSWORD 대입', re.compile(r'TEST_USER_PASSWORD\s*[=:]\s*[\'"]?([^\s\'",;]+)'), 'assign'),
    ('SUPABASE_SECRET_KEY, OPENROUTER_API_KEY 대입', re.compile(r'(?:SUPABASE_SECRET_KEY|OPENROUTER_API_KEY|SERVICE_ROLE_KEY)\s*[=:]\s*[\'"]?([^\s\'",;]+)'), 'assign'),
    ('비밀번호, 토큰, 키 이름에 따옴표 문자열 대입', re.compile(r'(?i)\b([A-Za-z_]*(?:secret|passw(?:or)?d|pwd|token|api[_-]?key|private[_-]?key)[A-Za-z_]*)["\']?\s*[:=]\s*(["\'])([^"\'\n]{6,})\2'), 'quoted'),
]
suffix_lens = collections.defaultdict(collections.Counter)
print('\n== 이름 있는 패턴')
named_secret_hits = 0
for label, rx, mode in named:
    cnt = 0
    detail = []
    byfile = collections.Counter()
    for sha, (typ, d) in data.items():
        text = d.decode('latin-1')
        for m in rx.finditer(text):
            ls = text.rfind('\n', 0, m.start()) + 1
            le = text.find('\n', m.end())
            line_txt = text[ls:le if le >= 0 else len(text)]
            if 'integrity' in line_txt or 'sha512-' in line_txt or re.match(r'\s*"[\w@/.-]+": "[\^~]?[\d.]+",?\s*$', line_txt):
                continue
            info = None
            if mode == 'jwt':
                info = jwt_info(m.group(0))
            elif mode == 'suffix':
                suf = m.group(0).split('-' if label.startswith('sk-or') else '_', 2)[-1]
                prefix_len = len('sk-or-') if label.startswith('sk-or') else len('sb_secret_')
                suf = m.group(0)[prefix_len:]
                if label.startswith('sk-or'):
                    suf = re.sub(r'^v1-', '', suf)
                info = f'접두어 뒤 {len(suf)}자, 서로 다른 글자 {len(set(suf))}종, 엔트로피 {entropy(suf):.2f}'
                if len(suf) < 16:
                    info = 'PLACEHOLDER ' + info  # 실제 키는 접두어 뒤가 훨씬 길다(오픈라우터 64자, sb_secret_ 30자 이상)
                suffix_lens[label][len(suf)] += 1
            elif mode == 'len':
                g = m.group(m.lastindex or 0)
                info = f'길이 {len(g)}자, 엔트로피 {entropy(g):.2f}'
            elif mode == 'public':
                info = None
            elif mode == 'url':
                scheme, user, pw, host = m.group(1), m.group(2), m.group(3), m.group(4)
                ph = bool(PLACE.search(pw))
                info = f'{scheme}://, 비밀번호 {"자리표시 모양" if ph else "실제 값처럼 보임"}(길이 {len(pw)}자), 호스트 {"로컬" if host.startswith(("localhost", "127.")) else "그 밖"}'
                if ph:
                    info = 'PLACEHOLDER ' + info
            elif mode == 'assign':
                g = m.group(1)
                ph = bool(PLACE.search(g)) or len(g) < 4
                info = ('PLACEHOLDER ' if ph else '') + f'값 길이 {len(g)}자, 엔트로피 {entropy(g):.2f}'
            elif mode == 'quoted':
                g = m.group(3)
                ph = bool(PLACE.search(g))
                info = ('PLACEHOLDER ' if ph else '') + f'이름 {m.group(1)}, 값 길이 {len(g)}자, 엔트로피 {entropy(g):.2f}'
            if SHOW_CTX and mode in ('assign', 'quoted') and not (info or '').startswith('PLACEHOLDER'):
                gi = 1 if mode == 'assign' else 3
                a, b = m.start(gi) - ls, m.end(gi) - ls
                masked = line_txt[:a] + f'<값 {b - a}자>' + line_txt[b:]
                masked = re.sub(r'[A-Za-z0-9+/_-]{16,}', '<긴 값>', masked)
                print(f'      [ctx] {where(sha)[:60]} | {masked.strip()[:170]!r}')
            cnt += 1
            detail.append((sha, info))
            byfile[where(sha)] += 1
    real = [x for x in detail if not (x[1] or '').startswith('PLACEHOLDER')]
    if mode == 'public':
        print(f'  {label}: {cnt}개 (문제로 치지 않음)')
        continue
    print(f'  {label}: 전체 {cnt}개' + (f', 그중 자리표시가 아닌 것 {len(real)}개' if mode in ('url', 'assign', 'quoted') else ''))
    shown = collections.OrderedDict()
    for sha, info in (real if mode in ('url', 'assign', 'quoted') else detail):
        shown.setdefault((where(sha), info), 0)
        shown[(where(sha), info)] += 1
    for (w, info), n in list(shown.items())[:12]:
        print(f'      - {n}회 | {w} | {info}')
    if len(shown) > 12:
        print(f'      - ... 이 밖에 {len(shown) - 12}종')
    if mode == 'suffix':
        dist = sorted(suffix_lens[label].items())
        print(f'      접두어 뒤 글자 수별 개수(글자 수:개수): {dict(dist)}')
        real = [x for x in detail if not (x[1] or '').startswith('PLACEHOLDER')]
        print(f'      16자 이상(실제 키 모양)인 것: {len(real)}개')
        named_secret_hits += len(real)
        continue
    named_secret_hits += len(real) if mode in ('url', 'assign', 'quoted') else cnt

# ---------- 4. 그 밖의 의심스러운 긴 무작위 문자열 ----------
print('\n== 그 밖의 의심스러운 긴 무작위 문자열 (영문 대소문자와 숫자가 모두 있고 엔트로피 4.0 이상, 32자 이상 / 16진수 32, 40, 64자 중 git 객체가 아닌 것)')
cand = re.compile(r'(?<![A-Za-z0-9+/_=-])[A-Za-z0-9+/_-]{32,}(?![A-Za-z0-9+/_=-])')
hexc = re.compile(r'(?<![0-9A-Za-z])[0-9a-f]{32}(?:[0-9a-f]{8})?(?:[0-9a-f]{24})?(?![0-9A-Za-z])')
gen = collections.defaultdict(list)
for sha, (typ, d) in data.items():
    if b'\0' in d:
        continue
    text = d.decode('utf-8', 'replace')
    for line in text.splitlines():
        if 'integrity' in line or 'sha512-' in line or 'sha1-' in line or 'data:image' in line:
            continue
        for m in cand.finditer(line):
            s = m.group(0)
            if re.fullmatch(r'[0-9a-f]+', s):
                continue
            if not (re.search(r'[A-Z]', s) and re.search(r'[a-z]', s) and re.search(r'\d', s)):
                continue
            if entropy(s) < 4.0:
                continue
            ctx = re.sub(r'[A-Za-z0-9+/_-]{16,}', '<긴 값>', line[max(0, m.start() - 20):m.start()])
            gen[('무작위 모양', where(sha))].append((len(s), entropy(s), ctx))
        for m in hexc.finditer(line):
            s = m.group(0)
            if len(s) not in (32, 40, 64) or s in all_objs:
                continue
            ctx = re.sub(r'[A-Za-z0-9+/_-]{16,}', '<긴 값>', line[max(0, m.start() - 20):m.start()])
            gen[('16진수', where(sha))].append((len(s), entropy(s), ctx))
total_gen = sum(len(v) for v in gen.values())
print(f'  {total_gen}개')
for (kind, w), items in list(gen.items())[:25]:
    lens = sorted({n for n, _, _ in items})
    print(f'      - {len(items)}개 | {kind} | {w} | 길이 {lens}')
    if SHOW_CTX:
        for n, e, c in items[:3]:
            print(f'            앞 20자: {c!r}')
if len(gen) > 25:
    print(f'      - ... 이 밖에 {len(gen) - 25}곳')

# ---------- 5. 파일 이름 ----------
print('\n== 지금까지 기록에 있는 모든 파일 이름 중 .env, 키, 비밀번호 모양')
names = sorted({p for ps in path_of.values() for p in ps} | {p for v in intro.values() for _, p in v})
sus = [n for n in names if re.search(r'(^|/)\.env|\.pem$|\.key$|id_rsa|credentials|secret', n, re.I)]
print(f'  전체 경로 {len(names)}개 중 {len(sus)}개:', sus[:10])

print('\n== 요약')
total = problems + named_secret_hits
print(f'  이름 있는 패턴과 .env 값 찾기에서 비밀로 보이는 것: {total}개')
print(f'  그 밖의 의심 문자열(사람이 확인할 것): {total_gen}개')
sys.exit(1 if total else 0)
