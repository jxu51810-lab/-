#!/usr/bin/env bash
# 把知识蒸馏系统推送到 GitHub：https://github.com/jxu51810-lab/-.git
#
# 用法一（推荐，凭据已缓存时）：
#   bash my-agent/.tools/push_to_github.sh
#
# 用法二（附带 PAT，Token 只写入本机凭据管理器，不入仓库、不落日志）：
#   GITHUB_TOKEN=ghp_xxx bash my-agent/.tools/push_to_github.sh
#
# 脚本特性：
#   · 代理隧道 502 时自动重试（当前环境到 github.com 的 CONNECT 偶发失败）
#   · 推送成功后用 git ls-remote 核验远端分支确实存在
#   · 认证类错误立即判定，不做无意义重试
#   · 失败时给出可执行的排查提示
set -uo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_DIR"

REMOTE="origin"
BRANCH="main"
MAX_RETRY="${MAX_RETRY:-8}"
RETRY_DELAY="${RETRY_DELAY:-15}"

echo "== 知识蒸馏系统推送 =="
echo "本地仓库: $REPO_DIR"
echo "待推送提交:"
git log --oneline -2 | sed 's/^/  /'

# ── 1. 写入凭据（若提供了 PAT）────────────────────────────────
if [ -n "${GITHUB_TOKEN:-}" ]; then
  echo
  echo "[1/4] 写入凭据管理器…"
  printf 'protocol=https\nhost=github.com\nusername=jxu51810-lab\npassword=%s\n\n' \
    "$GITHUB_TOKEN" | git-credential-manager store && echo "      已写入（Token 不进仓库、不进日志）"
else
  echo
  echo "[1/4] 使用已缓存凭据（如需提供 PAT：GITHUB_TOKEN=xxx bash \$0）"
fi

# ── 2. 凭据预检 ───────────────────────────────────────────────
echo
echo "[2/4] 检查凭据…"
if printf 'protocol=https\nhost=github.com\n\n' \
     | GIT_TERMINAL_PROMPT=0 GCM_INTERACTIVE=never timeout 25 git credential fill \
     | grep -q '^password='; then
  echo "      凭据可用 ✓"
else
  echo "      ⚠ 无可用凭据。请先获取 Token："
  echo "        https://github.com/settings/tokens/new"
  echo "        勾选 repo 权限（fine-grained 则限定本仓库 + Contents:Read and write）"
  echo "        然后执行：GITHUB_TOKEN=你的Token bash \$0"
fi

# ── 3. 推送（带重试）──────────────────────────────────────────
echo
echo "[3/4] 推送到 $REMOTE/$BRANCH …"
code=1
for i in $(seq 1 "$MAX_RETRY"); do
  out=$(GIT_TERMINAL_PROMPT=0 timeout 300 git push -u "$REMOTE" "$BRANCH" 2>&1)
  code=$?
  if [ "$code" -eq 0 ]; then
    echo "$out" | sed 's/^/      /'
    echo "      第 $i 次尝试成功 ✓"
    break
  fi
  # 认证类错误重试无意义，直接判定
  if echo "$out" | grep -qiE "could not read (Username|Password)|Authentication failed|terminal prompts disabled"; then
    echo "      认证失败（缺凭据）——不再重试"
    echo "$out" | sed 's/^/      /'
    exit 2
  fi
  echo "      第 $i/$MAX_RETRY 次失败：$(echo "$out" | head -1)"
  [ "$i" -lt "$MAX_RETRY" ] && { echo "      ${RETRY_DELAY}s 后重试（代理隧道偶发 502）…"; sleep "$RETRY_DELAY"; }
done

if [ "$code" -ne 0 ]; then
  echo
  echo "推送未完成。若持续 502，说明当前网络到 github.com 的代理隧道不可用："
  echo "  · 换个网络环境（关闭或更换代理）后重跑本脚本"
  echo "  · 或设置 NO_PROXY=github.com 让 git 直连（需本机可直连）"
  exit 3
fi

# ── 4. 核验 ───────────────────────────────────────────────────
echo
echo "[4/4] 核验远端分支…"
remote_head=$(timeout 40 git ls-remote --heads "$REMOTE" "$BRANCH" 2>&1)
if echo "$remote_head" | grep -q "refs/heads/$BRANCH"; then
  echo "      ✓ 远端已存在 $BRANCH：$(echo "$remote_head" | awk '{print $1}' | cut -c1-12)"
  echo
  echo "完成 → https://github.com/jxu51810-lab/-"
else
  echo "      ⚠ 未核验到远端分支：$remote_head"
  exit 4
fi
