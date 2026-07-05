import { MigrateDownArgs, MigrateUpArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "pages"
    SET "published_at" = "date_value"::timestamptz
    WHERE "date_value" IS NOT NULL
      AND trim("date_value") <> ''
      AND "date_value" ~ '^\\d{4}-\\d{2}-\\d{2}';

    UPDATE "_pages_v"
    SET "version_published_at" = "version_date_value"::timestamptz
    WHERE "version_date_value" IS NOT NULL
      AND trim("version_date_value") <> ''
      AND "version_date_value" ~ '^\\d{4}-\\d{2}-\\d{2}';

    ALTER TABLE "pages" DROP COLUMN IF EXISTS "date_value";
    ALTER TABLE "_pages_v" DROP COLUMN IF EXISTS "version_date_value";
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "date_value" varchar;
    ALTER TABLE "_pages_v" ADD COLUMN IF NOT EXISTS "version_date_value" varchar;

    UPDATE "pages"
    SET "date_value" = to_char("published_at" AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
    WHERE "published_at" IS NOT NULL;

    UPDATE "_pages_v"
    SET "version_date_value" = to_char("version_published_at" AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
    WHERE "version_published_at" IS NOT NULL;
  `);
}
