# 2026-12-13 20:56 KST
# 제출자의 이름과 학번(7자리)이 저장소의 어느 파일에 몇 번 있는지 센다. 이름과 번호 자체는 출력하지 않는다.
# 범위: 지금 추적 파일, 추적 파일의 경로, git 기록 전체(모든 객체), 커밋 메시지와 작성자.
# 사용법: python tests/schema/name-id-scan.py
# 이름은 코드 포인트로 만들어, 이 파일에도 이름이 글자로 들어가지 않게 한다.
import collections
import re
import subprocess

NAME = "".join(chr(c) for c in (0xC1A1, 0xBBFC, 0xC11C))
NUM = "".join(str(d) for d in (2, 6, 0, 1, 9, 4, 7))


def run(args):
    return subprocess.run(args, capture_output=True).stdout


pat_name = re.compile(NAME.encode())
pat_raw = re.compile(NUM.encode())
pat_d = re.compile(rb"(?<![0-9])" + NUM.encode() + rb"(?![0-9])")
pat_b = re.compile(rb"(?<![0-9A-Za-z])" + NUM.encode() + rb"(?![0-9A-Za-z])")


def count(data):
    return [len(p.findall(data)) for p in (pat_name, pat_raw, pat_d, pat_b)]


HEAD = "이름 | 번호(원문) | 번호(앞뒤 숫자 아님) | 번호(앞뒤 영숫자 아님)"
print("== A. 지금 추적 파일(HEAD)의 내용 ==")
tracked = [p.decode("utf-8", "replace") for p in run(["git", "ls-files", "-z"]).split(b"\0") if p]
print("추적 파일 수:", len(tracked))
rows = {}
for path in tracked:
    try:
        r = count(open(path, "rb").read())
    except OSError:
        continue
    if any(r):
        rows[path] = r
print(f"{'파일':62s} {HEAD}")
for k, v in sorted(rows.items()):
    print(f"{k:62s} {v[0]:4d} | {v[1]:4d} | {v[2]:4d} | {v[3]:4d}")
print("합계:", [sum(v[i] for v in rows.values()) for i in range(4)], " 해당 파일 수:", len(rows))
print()
print("== B. 추적 파일 경로에 이름이나 번호가 들어 있는가 ==")
print("이름이 들어간 경로:", sum(NAME in x for x in tracked), "개 / 번호가 들어간 경로:", sum(NUM in x for x in tracked), "개")
print()
print("== C. git 기록 전체(모든 브랜치와 태그에서 닿는 객체 + 닿지 않는 객체) ==")
paths = collections.defaultdict(list)
for line in run(["git", "rev-list", "--objects", "--all"]).decode("utf-8", "replace").splitlines():
    parts = line.split(" ", 1)
    if len(parts) == 2:
        paths[parts[0]].append(parts[1])
blobs = [l.split()[0] for l in run(["git", "cat-file", "--batch-check=%(objectname) %(objecttype)", "--batch-all-objects"]).decode().splitlines() if l.split()[1] == "blob"]
print("blob 수:", len(blobs), "(그 가운데 어떤 커밋의 경로에도 안 닿는 것은 '(경로 없음)'으로 표시)")
hist = collections.defaultdict(lambda: [0, 0, 0, 0, 0])
p = subprocess.Popen(["git", "cat-file", "--batch"], stdin=subprocess.PIPE, stdout=subprocess.PIPE)
for sha in blobs:
    p.stdin.write(sha.encode() + b"\n")
    p.stdin.flush()
    size = int(p.stdout.readline().split()[2])
    data = p.stdout.read(size)
    p.stdout.read(1)
    r = count(data)
    if any(r):
        for path in paths.get(sha, ["(경로 없음)"]):
            h = hist[path]
            for i in range(4):
                h[i] = max(h[i], r[i])
            h[4] += 1
p.stdin.close()
p.wait()
print(f"{'기록 속 경로':62s} {HEAD} (한 버전 안 최대) | 해당 버전 수")
for k, v in sorted(hist.items()):
    print(f"{k:62s} {v[0]:4d} | {v[1]:4d} | {v[2]:4d} | {v[3]:4d} | {v[4]:3d}")
print("해당 경로 수:", len(hist))
print()
print("== D. 커밋 메시지와 작성자, 태그 ==")
msgs = run(["git", "log", "--all", "--format=%an%n%ae%n%cn%n%B%x00"]).decode("utf-8", "replace")
print("커밋 수:", len(run(["git", "rev-list", "--all"]).split()), "| 이름이 든 줄:", msgs.count(NAME), "| 번호가 든 줄:", msgs.count(NUM))
print("태그:", run(["git", "tag", "-l"]).decode().split() or "없음")
