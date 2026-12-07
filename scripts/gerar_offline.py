"""Atualiza o inventário offline e sua versão depois de editar o jogo."""
import hashlib
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
files = [root / "index.html", root / "manifest.webmanifest"]
for folder in ("assets", "css", "js"):
    files.extend(p for p in (root / folder).rglob("*") if p.is_file() and p.suffix != ".txt")

digest = hashlib.sha256()
paths = []
for path in sorted(files):
    name = path.relative_to(root).as_posix()
    digest.update(name.encode() + b"\0" + hashlib.sha256(path.read_bytes()).digest())
    paths.append(name)

inventory = json.dumps(paths, ensure_ascii=False, indent=2)
(root / "offline-assets.js").write_text(
    f"const VERSAO = '{digest.hexdigest()[:16]}';\nconst ARQUIVOS = {inventory};\n",
    encoding="utf-8",
)
