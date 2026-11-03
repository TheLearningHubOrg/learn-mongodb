#!/usr/bin/env bash
# Runs every mongosh example in examples/mongosh against a live server.
# Each script creates and drops its own learn_NN_* database and exits non-zero
# on the first failed assertion.
#
#   MONGODB_URI=mongodb://localhost:27017 bash examples/run-mongosh.sh
#
# Without a local mongosh, run it inside the official image:
#   docker run --rm --network host -v "$PWD/examples:/examples:ro" mongo:8 \
#     bash /examples/run-mongosh.sh
set -euo pipefail

uri="${MONGODB_URI:-mongodb://localhost:27017}"
cd "$(dirname "$0")/mongosh"

failed=0
for script in [0-9][0-9]-*.js; do
  echo "== ${script}"
  if ! mongosh --quiet "${uri}" "${script}"; then
    echo "!! ${script} failed"
    failed=1
  fi
done

if [ "${failed}" -ne 0 ]; then
  echo "Some examples failed."
  exit 1
fi
echo "All mongosh examples passed."
