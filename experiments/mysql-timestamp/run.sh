#!/bin/sh
# Spin up a throwaway MySQL instance (socket only, no TCP), run boundary.sql,
# save raw output, shut down and delete the data directory.
# Usage: MYSQL_HOME_DIR=/path/to/mysql-8.4.x-macos15-arm64 ./run.sh
set -eu
HERE="$(cd "$(dirname "$0")" && pwd)"
M="${MYSQL_HOME_DIR:?set MYSQL_HOME_DIR to an unpacked MySQL tarball}"
WORK="$(mktemp -d)"
SOCK="$WORK/mysql.sock"
"$M/bin/mysqld" --no-defaults --initialize-insecure --datadir="$WORK/data" --log-error="$WORK/init.log"
"$M/bin/mysqld" --no-defaults --datadir="$WORK/data" --socket="$SOCK" --skip-networking \
  --mysqlx=OFF --log-error="$WORK/server.log" --pid-file="$WORK/mysqld.pid" &
i=0; until "$M/bin/mysqladmin" --no-defaults -uroot --socket="$SOCK" ping >/dev/null 2>&1; do
  i=$((i+1)); [ $i -gt 60 ] && { echo "server did not start"; cat "$WORK/server.log"; exit 1; }; sleep 1; done
{
  echo "# command: mysql --no-defaults -uroot --socket=<tmp> --force -vvv < boundary.sql"
  echo "# server: $("$M/bin/mysqld" --version)"
  echo "# host: $(uname -sm)"
  echo "# date run (UTC): $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  "$M/bin/mysql" --no-defaults -uroot --socket="$SOCK" --force -vvv < "$HERE/boundary.sql" 2>&1 || true
} > "$HERE/output.txt"
"$M/bin/mysqladmin" --no-defaults -uroot --socket="$SOCK" shutdown
wait
rm -rf "$WORK"
cat "$HERE/output.txt"
