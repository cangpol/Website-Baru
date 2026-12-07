-- Program studi baru berstatus Coming Soon: Psikologi di Fakultas Kesehatan (FH), lainnya di FSH.
-- Database kosong belum punya fakultas; di sana baris ini diisi oleh prisma/seed.ts.
INSERT INTO "Program" ("id", "facultyId", "name", "slug", "degreeTitle", "accreditation", "updatedAt")
SELECT v.id, f."id", v.name, v.slug, v.title, 'Coming Soon', CURRENT_TIMESTAMP
FROM (VALUES
  ('prodi-psikologi', 'Psikologi', 'psikologi', 'S.Psi.', 'FH'),
  ('prodi-hukum', 'Hukum', 'hukum', 'S.H.', 'FSH'),
  ('prodi-ilmu-komunikasi', 'Ilmu Komunikasi', 'ilmu-komunikasi', 'S.I.Kom.', 'FSH')
) AS v(id, name, slug, title, code)
JOIN "Faculty" f ON f."code" = v.code
ON CONFLICT ("slug") DO NOTHING;
