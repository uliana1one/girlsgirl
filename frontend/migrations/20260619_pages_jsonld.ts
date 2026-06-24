import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "json_ld" varchar;
    ALTER TABLE "_pages_v" ADD COLUMN IF NOT EXISTS "version_json_ld" varchar;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "pages" DROP COLUMN IF EXISTS "json_ld";
    ALTER TABLE "_pages_v" DROP COLUMN IF EXISTS "version_json_ld";
  `)
}
