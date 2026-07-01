import { MigrateDownArgs, MigrateUpArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "published_at" timestamp(3) with time zone;
    ALTER TABLE "_pages_v" ADD COLUMN IF NOT EXISTS "version_published_at" timestamp(3) with time zone;

    UPDATE "pages" SET "published_at" = "created_at" WHERE "published_at" IS NULL;

    UPDATE "_pages_v" AS v
    SET "version_published_at" = p."published_at"
    FROM "pages" AS p
    WHERE v."parent_id" = p."id";
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "pages" DROP COLUMN IF EXISTS "published_at";
    ALTER TABLE "_pages_v" DROP COLUMN IF EXISTS "version_published_at";
  `);
}
