#!/usr/bin/env python3
"""Install the skill for Codex/Claude Code or create a dashboard project."""

from __future__ import annotations

import argparse
import os
import secrets
import shutil
from pathlib import Path


SKILL_DIR = Path(__file__).resolve().parents[1]
SKILL_NAME = "build-social-analytics-dashboard"


def default_destination(target: str) -> Path:
    home = Path.home()
    if target == "codex":
        return Path(os.environ.get("CODEX_HOME", home / ".codex")) / "skills" / SKILL_NAME
    if target == "claude-global":
        return home / ".claude" / "skills" / SKILL_NAME
    if target == "claude-project":
        return Path.cwd() / ".claude" / "skills" / SKILL_NAME
    return Path.cwd() / "social-analytics-dashboard"


def copy_tree(source: Path, destination: Path, force: bool) -> None:
    if destination.exists():
        if not force:
            raise SystemExit(f"Ziel existiert bereits: {destination}. --force zum Ersetzen verwenden.")
        shutil.rmtree(destination)
    destination.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(source, destination, ignore=shutil.ignore_patterns("node_modules", ".next", "*.db", ".env.local"))


def write_local_env(destination: Path) -> None:
    env_path = destination / ".env.local"
    if env_path.exists():
        return
    env_path.write_text(
        "DATABASE_URL=\"file:./social-analytics.db\"\n"
        f"APP_ENCRYPTION_KEY=\"{secrets.token_hex(32)}\"\n"
        f"OAUTH_STATE_SECRET=\"{secrets.token_hex(32)}\"\n"
        "PUBLIC_BASE_URL=\"http://127.0.0.1:3000\"\n",
        encoding="utf-8",
    )


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--target", choices=["codex", "claude-global", "claude-project", "dashboard"], required=True)
    parser.add_argument("--destination", type=Path)
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()

    destination = (args.destination or default_destination(args.target)).expanduser().resolve()
    source = SKILL_DIR / "assets" / "dashboard-template" if args.target == "dashboard" else SKILL_DIR
    copy_tree(source, destination, args.force)
    if args.target == "dashboard":
        write_local_env(destination)
    print(f"Installiert: {destination}")


if __name__ == "__main__":
    main()
