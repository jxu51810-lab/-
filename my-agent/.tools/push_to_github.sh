#!/usr/bin/env bash
# 用 GitHub Personal Access Token 完成知识蒸馏系统的首次推送。
#
# 用法：
#   GITHUB_TOKEN=ghp_xxx bash .tools/push_to_github.sh
#
# Token 需要具备该仓库的 contents:write 权限（classic token 勾选 repo，
# 或 fine-grained token 限定仓库 + Contents:Read and write）。
#
# 脚本会：
#   1. 把 Token 写入 Windows 凭据管理器（经由 git credential-manager）
#   2. 推送 main 到 origin
#   3. 核验远端分支确实存在
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_DIR"

if [ -z "${GITHUB_TOKEN:-}" ]; then
  echo "错误：请通过环境变量传入 GITHUB_TOKEN" >&2
  exit 1
fi

REMOTE_URL="https://github.com/jxu51810-lab/-.git"
USERNAME="jxu51810-lab"

echo "[1/3] 写入凭据管理器…"
printf 'protocol=https\nhost=github.com\nusername=%s\npassword=%s\n\n' \
  "$USERNAME" "$GITHUB_TOKEN" | git-credential-manager store

echo "[2/3] 推送 main → origin…"
GIT_TERMINAL_PROMPT=0 git push -u origin main

echo "[3/3] 核验远端分支…"
git ls-remote --heads origin main

echo "完成。远端：$REMOTE_URL"
