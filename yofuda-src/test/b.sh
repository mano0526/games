#!/bin/bash
# 絵の試験の 入口を まとめる
cd "$(dirname "$0")";NODE_PATH=$W/nm/node_modules $W/nm/node_modules/.bin/esbuild ${1:-scene}.js --bundle --outfile=${1:-scene}.out.js --log-level=warning
