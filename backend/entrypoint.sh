#!/bin/bash
set -e

echo "Waiting for database..."
while ! python -c "
import psycopg2, os
psycopg2.connect(
    dbname=os.environ.get('DB_NAME','jobdb'),
    user=os.environ.get('DB_USER','jobuser'),
    password=os.environ.get('DB_PASSWORD','jobpassword'),
    host=os.environ.get('DB_HOST','db'),
    port=os.environ.get('DB_PORT','5432'),
)" 2>/dev/null; do
  echo "  db not ready, retrying..."
  sleep 1
done
echo "Database is ready."

python manage.py migrate --noinput
exec "$@"
