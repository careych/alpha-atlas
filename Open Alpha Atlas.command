#!/bin/zsh
# Double-click to open Alpha Atlas at http://127.0.0.1:8774/ (opening site/index.html directly also works).
cd -- "${0:A:h}/site" || exit 1

url='http://127.0.0.1:8774/'
if /usr/bin/curl --noproxy '*' -fsS --max-time 2 "${url}index.html" 2>/dev/null | /usr/bin/cmp -s - index.html; then
  /usr/bin/open "${url}index.html"
  exit $?
fi

( sleep 1; /usr/bin/open "${url}index.html" ) &
exec /opt/homebrew/bin/python3 -m http.server 8774 --bind 127.0.0.1
