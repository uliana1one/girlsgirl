import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "sitemap_priority" numeric DEFAULT 0.7;
    ALTER TABLE "_pages_v" ADD COLUMN IF NOT EXISTS "version_sitemap_priority" numeric;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "pages" DROP COLUMN IF EXISTS "sitemap_priority";
    ALTER TABLE "_pages_v" DROP COLUMN IF EXISTS "version_sitemap_priority";
  `)
}
