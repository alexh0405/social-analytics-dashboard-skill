#!/usr/bin/env python3
"""Create local secrets and initialize the local SQLite database."""

from pathlib import Path
import os
import secrets
import subprocess
import time


root = Path(__file__).resolve().parents[1]
env_path = root / ".env.local"
if not env_path.exists():
    env_path.write_text(
        "DATABASE_URL=\"file:./social-analytics.db\"\n"
        f"APP_ENCRYPTION_KEY=\"{secrets.token_hex(32)}\"\n"
        f"OAUTH_STATE_SECRET=\"{secrets.token_hex(32)}\"\n"
        "PUBLIC_BASE_URL=\"http://127.0.0.1:3000\"\n",
        encoding="utf-8",
    )
    print(".env.local mit lokalen Secrets erstellt")
env = os.environ.copy()
database_path = root / "prisma" / "social-analytics.db"
database_path.touch(exist_ok=True)
env["DATABASE_URL"] = f"file:{database_path}"
env.setdefault("RUST_LOG", "info")
subprocess.run(["npx", "prisma", "generate"], cwd=root, env=env, check=True)
for attempt in range(3):
    result = subprocess.run(["npx", "prisma", "db", "push", "--skip-generate"], cwd=root, env=env)
    if result.returncode == 0:
        break
    if attempt == 2:
        raise SystemExit("SQLite-Initialisierung ist nach drei Versuchen fehlgeschlagen.")
    time.sleep(attempt + 1)
print("SQLite-Datenbank initialisiert")
