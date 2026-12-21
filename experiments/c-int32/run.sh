#!/bin/sh
# Compile and run experiment A. Output is written to output.txt.
set -e
cd "$(dirname "$0")"
{
  echo "# command: cc -std=c11 -Wall -Wextra -O2 y2038.c -o y2038 && ./y2038"
  echo "# compiler: $(cc --version | head -1)"
  echo "# host: $(uname -sm)"
  echo "# date run (UTC): $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  cc -std=c11 -Wall -Wextra -O2 y2038.c -o y2038
  ./y2038
} > output.txt 2>&1
cat output.txt
