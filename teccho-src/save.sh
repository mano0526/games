#!/bin/bash
# 使い方: save.sh "説明"  確かめに通った時だけ 保存して 送る（作業用ブランチ → main。強制はしない）
set -e; cd "$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"; B=$(git branch --show-current)
if [ -d "$TSC" ]; then U=$(bash teccho-src/test/undef.sh "$TSC" | grep -v NetDB || true); if [ -n "$U" ]; then echo "どこにも ない 名前：$U"; exit 1; fi; fi   # TSC=typescriptの node_modules
PART=1 timeout 420 node teccho-src/test/smoke.js & A=$!; PART=2 timeout 420 node teccho-src/test/smoke.js & B_=$!; PART=3 timeout 420 node teccho-src/test/smoke.js & C_=$!; wait $A; wait $B_; wait $C_   # 2つに 分けて 同時に
git add teccho teccho-src teccho.html CLAUDE.md index.html netdb.js
git diff --cached --quiet || git commit -q -m "$1" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01L2UM6Lsn9hWQtKBbb9jY47"
git fetch -q origin main; git merge -q --no-edit origin/main
git push -q origin "HEAD:$B"; git push -q origin HEAD:main
git fetch -q origin main; echo "保存した $(git log --oneline -1) / main と同じ: $([ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] && echo はい || echo いいえ)"
