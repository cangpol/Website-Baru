#!/bin/sh
# Terapkan migrasi. Database lama yang dibuat dengan "prisma db push" (belum punya
# riwayat migrasi) otomatis di-baseline ke 0_init, lalu migrasi berikutnya dijalankan.
set -u
if out=$(npx prisma migrate deploy 2>&1); then
  echo "$out"; exit 0
fi
echo "$out"
if echo "$out" | grep -q "P3005"; then
  echo "Database sudah berisi tabel tanpa riwayat migrasi: baseline 0_init."
  npx prisma migrate resolve --applied 0_init && npx prisma migrate deploy
else
  exit 1
fi
