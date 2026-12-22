"""Run every extracted lesson code block and report the ones that fail."""
import pathlib
import subprocess
import sys

blocks = sorted((pathlib.Path(__file__).parent / "blocks").glob("*.py"))
failed = []
for b in blocks:
    r = subprocess.run([sys.executable, str(b)], capture_output=True, text=True, timeout=180)
    if r.returncode != 0:
        failed.append(b.name)
        print(f"FAIL {b.name}\n{r.stderr.strip().splitlines()[-1] if r.stderr.strip() else ''}")
print(f"{len(blocks) - len(failed)}/{len(blocks)} blocks ran cleanly")
sys.exit(1 if failed else 0)
