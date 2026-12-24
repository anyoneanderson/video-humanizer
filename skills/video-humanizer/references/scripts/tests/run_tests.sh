#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
SKILL_DIR="$(cd "$SCRIPT_DIR/../../.." && pwd)"
REPO_ROOT="$(cd "$SKILL_DIR/../.." && pwd)"

node "$SCRIPT_DIR/run_tests.mjs"
bash "$REPO_ROOT/scripts/check-skill-line-budget.sh"
bash "$REPO_ROOT/scripts/check_skill_quality.sh" "$SKILL_DIR/SKILL.md"
