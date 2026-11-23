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
PUBLISHED_CASES=(
  bq_b2c_vrbo
  bq_b2b_inventory_management
  bq_b2c_checkout
  bq_b2b_package
  bq_b2b_provider_app
  byp_provider_platform
)

# Allowlist: only these paths are published. Everything else in site/ stays local.
FILTERS=(
  --exclude "*"
  --include "index.html"
  --include "analytics.js"
  --include "css/*"                    # shared stylesheets
  --include "js/*"                     # shared scripts
  --include "images/landing/*"         # landing card images (/ and /workboard/)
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
  --include "workboard/index.html"    # new hub (noindex)
  --include "workboard/case-study-legacy.css"  # frozen; remove when all cases are migrated
)
for case_name in "${PUBLISHED_CASES[@]}"; do
  FILTERS+=(--include "workboard/$case_name/*")
done
FILTERS+=(--exclude "*.md" --exclude "*.DS_Store")


if [[ "${1:-}" != "--go" ]]; then
  echo
  echo "PREVIEW ONLY. Nothing was uploaded. Files that would upload to $BUCKET:"
  echo
  aws s3 sync site/ "$BUCKET" "${FILTERS[@]}" --dryrun | sed 's/^(dryrun) upload: site\//  /; s/ to s3:.*$//'
  echo
  echo "If the list looks right, run: ./publish.sh --go"
  exit 0
fi

echo "Uploading changed files to $BUCKET..."
aws s3 sync site/ "$BUCKET" "${FILTERS[@]}" --acl public-read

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
