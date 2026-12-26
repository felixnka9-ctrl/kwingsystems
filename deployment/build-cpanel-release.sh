#!/usr/bin/env bash
set -euo pipefail

# Run in the GitHub Actions checkout after Composer and Vite have finished.
source_dir="$(git rev-parse --show-toplevel)"
stage_dir="$(mktemp -d "${RUNNER_TEMP:?}/kwings-release.XXXXXX")"
index_file="$(mktemp "${RUNNER_TEMP}/kwings-index.XXXXXX")"
rm "$index_file"
trap 'rm -rf "$stage_dir"; rm -f "$index_file"' EXIT

git archive HEAD app bootstrap/app.php bootstrap/providers.php config database/migrations resources routes public artisan composer.json composer.lock .cpanel.yml deployment/deploy-cpanel.sh | tar -x -C "$stage_dir"
mkdir -p "$stage_dir/vendor" "$stage_dir/public/build"
rsync -a "$source_dir/vendor/" "$stage_dir/vendor/"
rsync -a --delete "$source_dir/public/build/" "$stage_dir/public/build/"
mkdir -p "$stage_dir"/storage/{app/private,app/public,framework/cache/data,framework/cache/locks,framework/sessions,framework/views,logs} "$stage_dir/bootstrap/cache"
for directory in storage/app/private storage/app/public storage/framework/cache/data storage/framework/cache/locks storage/framework/sessions storage/framework/views storage/logs bootstrap/cache; do
    cp "$source_dir/$directory/.gitkeep" "$stage_dir/$directory/.gitkeep"
done

python3 - "$stage_dir" <<'PY'
import json
import pathlib
import sys

root = pathlib.Path(sys.argv[1])
for name in ("vendor/autoload.php", "public/index.php", "public/.htaccess",
             "public/build/manifest.json", "config/view.php", "artisan"):
    if not (root / name).is_file():
        raise SystemExit(f"Missing release file: {name}")
build = (root / "public/build").resolve()
manifest = json.loads((build / "manifest.json").read_text())
for entry in manifest.values():
    for name in [entry["file"], *entry.get("css", []), *entry.get("assets", [])]:
        path = (build / name).resolve()
        if not path.is_relative_to(build) or not path.is_file():
            raise SystemExit(f"Missing or invalid Vite asset: {name}")
for path in root.rglob("*"):
    if path.is_file() and (path.name == ".env" or path.name.startswith(".env.") or path.name == "auth.json"):
        raise SystemExit(f"Unexpected environment file in release: {path.relative_to(root)}")
PY

parent=""
if git ls-remote --exit-code --heads origin refs/heads/cpanel-release >/dev/null; then
    git fetch origin refs/heads/cpanel-release
    parent="$(git rev-parse FETCH_HEAD)"
fi
source_commit="$(git rev-parse HEAD)"
export GIT_DIR="$source_dir/.git" GIT_WORK_TREE="$stage_dir" GIT_INDEX_FILE="$index_file"
git -C "$stage_dir" read-tree --empty
git -C "$stage_dir" add --force --all
tree="$(git -C "$stage_dir" write-tree)"
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
if [ -n "$parent" ]; then
    commit="$(git commit-tree "$tree" -p "$parent" -m "cPanel release from $source_commit")"
else
    commit="$(git commit-tree "$tree" -m "cPanel release from $source_commit")"
fi
git push origin "$commit:refs/heads/cpanel-release"
