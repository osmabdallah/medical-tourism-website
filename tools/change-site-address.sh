#!/bin/sh
# Changes the website address used in page links for Google and social previews
# (canonical links, social preview tags, structured data, sitemap.xml, robots.txt).
# Usage, from the top folder of the repository:
#   sh tools/change-site-address.sh https://www.example.com/
# The new address must start with https:// and end with /.
set -e
NEW="$1"
case "$NEW" in https://*/) ;; *) echo "Give the new address, starting with https:// and ending with /"; exit 1 ;; esac
OLD="$(cat site-address.txt)"
[ "$OLD" = "$NEW" ] && { echo "Already $NEW"; exit 0; }
for f in *.html sitemap.xml robots.txt; do
  sed -i.bak "s#$OLD#$NEW#g" "$f" && rm -f "$f.bak"
done
echo "$NEW" > site-address.txt
echo "Changed $OLD to $NEW"
