import path from "path";
import { fileURLToPath } from "url";

import { postgresAdapter } from "@payloadcms/db-postgres";
import { buildConfig, type SharpDependency } from "payload";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import sharp from "sharp";

import { Media } from "./collections/Media";
import { Pages } from "./collections/Pages";
import { Posts } from "./collections/Posts";
import { Users } from "./collections/Users";
import { Landing } from "./globals/Landing";
import { SfPage } from "./globals/SfPage";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

function resolvePayloadDatabaseUrl(): string {
  return (
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.DATABASE_URL ||
    process.env.DATABASE_URI ||
    ""
  );
}

function resolvePayloadPoolMax(): number {
  const raw = process.env.PAYLOAD_DB_POOL_MAX;
  if (!raw) return 3;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 3;
}

const payloadDatabaseUrl = resolvePayloadDatabaseUrl();
if (!payloadDatabaseUrl) {
  throw new Error(
    "Missing Postgres connection string for Payload CMS. Set POSTGRES_URL (recommended on Vercel) or DATABASE_URL.",
  );
}

export default buildConfig({
  plugins: [
    vercelBlobStorage({
      collections: {
        media: true,
      },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  ],
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
      importMapFile: path.resolve(dirname, "./app/(payload)/cms/importMap.js"),
    },
  },
  collections: [Users, Media, Posts, Pages],
  globals: [Landing, SfPage],
  routes: {
    admin: "/cms",
    api: "/cms/api",
    graphQL: "/cms/api/graphql",
    graphQLPlayground: "/cms/api/graphql-playground",
  },
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db: postgresAdapter({
    pool: {
      connectionString: payloadDatabaseUrl,
      max: resolvePayloadPoolMax(),
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 10_000,
    },
  }),
  sharp: sharp as unknown as SharpDependency,
});
