#!/usr/bin/env bash
# Après chaque fichier écrit par Claude : mise en forme, puis lint. Une erreur de lint lui est renvoyée (code 2).
set -u
fichier=$(node -e 'let s="";process.stdin.on("data",(d)=>(s+=d)).on("end",()=>{try{console.log(JSON.parse(s).tool_input.file_path||"")}catch{}})')
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
[[ -f "$fichier" && "$fichier" == "$PWD"/* && -x node_modules/.bin/prettier ]] || exit 0

node_modules/.bin/prettier --write --ignore-unknown --log-level warn "$fichier" >&2 || exit 2
case "$fichier" in
  *.js | *.mjs) node_modules/.bin/eslint --fix --no-warn-ignored "$fichier" >&2 || exit 2 ;;
esac
