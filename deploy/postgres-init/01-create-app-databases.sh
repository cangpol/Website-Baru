#!/bin/sh
# Runs ONCE, the first time the postgres-data volume is created.
# Creates one database and one login per app, so each app can only touch its own data.
# To add a database later (e.g. the LMS), use scripts/add-database.sh instead.
set -eu

create_db() {
  name=$1
  password=$2
  echo "Creating database and user: $name"
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname postgres \
    -v name="$name" -v pass="$password" <<'SQL'
CREATE ROLE :"name" LOGIN PASSWORD :'pass';
CREATE DATABASE :"name" OWNER :"name";
REVOKE ALL ON DATABASE :"name" FROM PUBLIC;
SQL
}

create_db pmb "$PMB_DB_PASSWORD"
create_db website "$WEBSITE_DB_PASSWORD"
