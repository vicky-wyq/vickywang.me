#!/usr/bin/env bash
# Publish site/ (the site itself, plain HTML) to S3, then refresh CloudFront.
#
#   ./publish.sh        Preview: list what WOULD upload. Nothing changes.
#   ./publish.sh --go   Build, upload changed files, and invalidate CloudFront.
#
# Needs BUCKET in .environment.sh (for example s3://vickywang.me).
# Optional: DISTRIBUTION_ID in .environment.sh; otherwise it is looked up by domain.

set -euo pipefail
cd "$(dirname "$0")"
source .environment.sh
: "${BUCKET:?BUCKET is not set in .environment.sh}"

DOMAIN="vickywang.me"

# Finished case studies. Add a folder name here when a case study is done.
# They live in site/cases/ and are shared by every landing page.
PUBLISHED_CASES=(
  vrbo
  inventory
  checkout
  packages
  provider-app
  bookyourpet
)

# Allowlist: only these paths are published. Everything else in site/ stays local.
FILTERS=(
  --exclude "*"
  --include "index.html"
  --include "analytics.js"
  --include "site.css"                 # the one stylesheet
  --include "js/*"                     # shared scripts
  --include "images/landing_inventory_after.png"
  --include "images/landing_inventory_before.png"
  --include "images/landing_package_after.png"
  --include "images/landing_package_before.png"
  --include "images/landing_vrbo_after.svg"
  --include "images/landing_vrbo_before.png"
  --include "images/checkout-summary-crop.svg"
  --include "images/checkout-summary-crop_before.png"
  --include "images/checkout-mobile-crop.svg"
  --include "images/checkout-mobile-crop_before.png"
  --include "resume/*"
  --include "robots.txt"
  --include "sitemap.xml"
  --include "site.webmanifest"
  --include "favicon*"
  --include "apple-touch-icon.png"
  --include "android-chrome-*"
  --include "photo_profile_avatar.png"
  --include "project_images/*"      # landing card images
  --include "thumbnails/*"
  --include "home/*"                  # the door design: / and workstory share it
  --include "workboard/*"             # landing page (noindex)
  --include "workframe/*"             # landing page (noindex)
  --include "workstory/*"             # landing page (noindex)
)
for case_name in "${PUBLISHED_CASES[@]}"; do
  FILTERS+=(--include "cases/$case_name/*")
done
FILTERS+=(--exclude "*.md" --exclude "*.DS_Store")

# Extra folders that live outside site/ but publish to the same bucket.
# Format: "local_folder:path_on_site"
EXTRA_FOLDERS=(
  "bq_font_testing:bq_font_testing"   # BQ font test page (noindex)
)
EXTRA_FILTERS=(--exclude "*.md" --exclude "*.DS_Store")


if [[ "${1:-}" != "--go" ]]; then
  echo
  echo "PREVIEW ONLY. Nothing was uploaded. Files that would upload to $BUCKET:"
  echo
  aws s3 sync site/ "$BUCKET" "${FILTERS[@]}" --dryrun | sed 's/^(dryrun) upload: site\//  /; s/ to s3:.*$//'
  for pair in "${EXTRA_FOLDERS[@]}"; do
    [[ -d "${pair%%:*}" ]] || continue   # folder is not on this Mac: skip it
    aws s3 sync "${pair%%:*}/" "$BUCKET/${pair#*:}/" "${EXTRA_FILTERS[@]}" --dryrun | sed 's/^(dryrun) upload: /  /; s/ to s3:.*$//'
  done
  echo
  echo "If the list looks right, run: ./publish.sh --go"
  exit 0
fi

echo "Uploading changed files to $BUCKET..."
aws s3 sync site/ "$BUCKET" "${FILTERS[@]}" --acl public-read
for pair in "${EXTRA_FOLDERS[@]}"; do
  [[ -d "${pair%%:*}" ]] || continue   # folder is not on this Mac: skip it
  aws s3 sync "${pair%%:*}/" "$BUCKET/${pair#*:}/" "${EXTRA_FILTERS[@]}" --acl public-read
done

if [[ -z "${DISTRIBUTION_ID:-}" ]]; then
  QUERY='DistributionList.Items[?contains(Aliases.Items || `[]`, `"'"$DOMAIN"'"`)].Id | [0]'
  DISTRIBUTION_ID="$(aws cloudfront list-distributions --query "$QUERY" --output text)"
fi

if [[ -z "$DISTRIBUTION_ID" || "$DISTRIBUTION_ID" == "None" ]]; then
  echo "Uploaded, but no CloudFront distribution found for $DOMAIN."
  echo "Add DISTRIBUTION_ID=... to .environment.sh, then invalidate \"/*\" in the console."
  exit 1
fi

echo "Refreshing CloudFront ($DISTRIBUTION_ID)..."
aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION_ID" --paths "/*" \
  --query 'Invalidation.Id' --output text > /dev/null

echo "Published. The live site updates within a few minutes."
