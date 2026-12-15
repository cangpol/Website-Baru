#!/usr/bin/env bash
# Create a new database + login for a new app (for example the LMS).
#
#   ./scripts/add-database.sh lms
#
# Prints a random password; put it in .env for the new app.
# Run while the shared stack (infra.yml) is up.
set -euo pipefail
cd "$(dirname "$0")/.."

name=${1:-}
if [[ ! "$name" =~ ^[a-z][a-z0-9_]{1,30}$ ]]; then
  echo "Usage: $0 <name>   (lowercase letters, digits, underscore)" >&2
  exit 1
fi

password=$(openssl rand -hex 24)

docker compose -f infra.yml exec -T postgres psql -v ON_ERROR_STOP=1 -U postgres -d postgres \
  -v name="$name" -v pass="$password" <<'SQL'
CREATE ROLE :"name" LOGIN PASSWORD :'pass';
CREATE DATABASE :"name" OWNER :"name";
REVOKE ALL ON DATABASE :"name" FROM PUBLIC;
SQL

echo
echo "Database '$name' created."
echo "Connection string for the app container:"
echo "  postgres://$name:$password@postgres:5432/$name"
echo "Save the password now; it is not stored anywhere else."
