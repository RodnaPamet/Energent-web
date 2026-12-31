#!/usr/bin/env bash
# Looks for passwords, keys and tokens in every commit of this repository, not
# only in the newest files: what was pushed once stays public after it is
# deleted. The same file stands in energent-web and energent-ios.
#
# A real finding is not repaired by deleting it. Revoke the key first. A false
# one gets its fingerprint and a reason in .gitleaksignore.
set -euo pipefail

version=8.30.1
sha256=551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb # linux_x64

[ "$(uname -sm)" = "Linux x86_64" ] || { echo "Runs on Linux x86_64, as in CI." >&2; exit 2; }
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
file=gitleaks_${version}_linux_x64.tar.gz
curl -fsSL --retry 3 -o "$work/$file" "https://github.com/gitleaks/gitleaks/releases/download/v$version/$file"
echo "$sha256  $work/$file" | sha256sum --check --quiet
tar -xzf "$work/$file" -C "$work" gitleaks

# First prove that it finds something: a made-up token, put together here so
# that it never stands in a file.
mkdir "$work/planted"
printf 'token = "%s_%s"\n' ghp 'x7Kq2VbN9mTz4RwYc8HdLs3PfGj6Ea1Uo5Ti' > "$work/planted/config.txt"
if "$work/gitleaks" dir "$work/planted" --no-banner --log-level error > /dev/null 2>&1; then
    echo "The scanner did not find the planted token, so its answer means nothing." >&2
    exit 1
fi

[ "$(git rev-parse --is-shallow-repository)" = false ] || { echo "Needs the whole history (fetch-depth: 0)." >&2; exit 2; }
"$work/gitleaks" git . --log-opts=--all --redact --no-banner --verbose
