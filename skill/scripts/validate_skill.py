#!/usr/bin/env python3
"""Small dependency-free CI validator for the portable skill package."""

from pathlib import Path
import re
import sys


root = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
skill = root / "SKILL.md"
if not skill.exists():
    raise SystemExit("SKILL.md fehlt")
text = skill.read_text(encoding="utf-8")
if not re.search(r"^---\nname: build-social-analytics-dashboard\ndescription: .+\n---", text, re.S):
    raise SystemExit("Frontmatter ist ungueltig")
required = [
    root / "agents" / "openai.yaml",
    root / "scripts" / "install.py",
    root / "assets" / "dashboard-template" / "package.json",
]
missing = [str(path) for path in required if not path.exists()]
if missing:
    raise SystemExit("Fehlende Dateien: " + ", ".join(missing))
print("Skill-Struktur gueltig")
