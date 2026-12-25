#!/bin/sh
set -e

# Support both DATABASE_URL and Vercel/Neon POSTGRES_URL
RAW_DB_URL="${DATABASE_URL:-$POSTGRES_URL}"

# Auto-convert Render/Railway/Neon style postgres:// or postgresql:// URLs into Spring Boot JDBC properties
if [ -n "$RAW_DB_URL" ]; then
  case "$RAW_DB_URL" in
    postgres://*|postgresql://*)
      NO_SCHEME="${RAW_DB_URL#*://}"
      USERINFO_AND_HOST="${NO_SCHEME%%/*}"
      DB_AND_QUERY="${NO_SCHEME#*/}"
      DB_NAME="${DB_AND_QUERY%%\?*}"

      QUERY_SUFFIX=""
      case "$DB_AND_QUERY" in
        *\?*)
          QUERY_RAW="${DB_AND_QUERY#*\?}"
          # Strip channel_binding parameter safely without failing under set -e
          CLEAN_QUERY=$(printf '%s\n' "$QUERY_RAW" | tr '&' '\n' | awk '!/^channel_binding=/ && length($0)>0 { if (out) out=out "&" $0; else out=$0 } END { print out }')
          if [ -n "$CLEAN_QUERY" ]; then
            QUERY_SUFFIX="?${CLEAN_QUERY}"
          fi
          ;;
      esac

      case "$USERINFO_AND_HOST" in
        *@*)
          USERINFO="${USERINFO_AND_HOST%%@*}"
          HOSTPORT="${USERINFO_AND_HOST#*@}"
          DB_USER="${USERINFO%%:*}"
          DB_PASS="${USERINFO#*:}"
          export DATABASE_USERNAME="${DATABASE_USERNAME:-$DB_USER}"
          export DATABASE_PASSWORD="${DATABASE_PASSWORD:-$DB_PASS}"
          ;;
        *)
          HOSTPORT="$USERINFO_AND_HOST"
          ;;
      esac

      case "$HOSTPORT" in
        *-pooler.*)
          if [ -n "$QUERY_SUFFIX" ]; then
            QUERY_SUFFIX="${QUERY_SUFFIX}&prepareThreshold=0"
          else
            QUERY_SUFFIX="?prepareThreshold=0"
          fi
          ;;
      esac

      case "$HOSTPORT" in
        *:*)
          export DATABASE_URL="jdbc:postgresql://${HOSTPORT}/${DB_NAME}${QUERY_SUFFIX}"
          ;;
        *)
          export DATABASE_URL="jdbc:postgresql://${HOSTPORT}:5432/${DB_NAME}${QUERY_SUFFIX}"
          ;;
      esac

      export DATABASE_DRIVER="${DATABASE_DRIVER:-org.postgresql.Driver}"
      export JPA_DIALECT="${JPA_DIALECT:-org.hibernate.dialect.PostgreSQLDialect}"
      ;;
  esac
fi

# Note: Keep Spring Security CORS working on ephemeral/preview Vercel URLs if FRONTEND_URL is provided,
# and listen on PORT (80 on Vercel containers, 8081 locally).
exec java -Dserver.port="${PORT:-8081}" -jar /app/app.jar
