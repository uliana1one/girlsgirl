import * as migration_20260614_151841_initial from "./20260614_151841_initial";
import * as migration_20260614_152028_initial from "./20260614_152028_initial";
import * as migration_20260617_184211_pages_drafts from "./20260617_184211_pages_drafts";
import * as migration_20260619_pages_jsonld from "./20260619_pages_jsonld";
import * as migration_20260620_pages_sitemap_priority from "./20260620_pages_sitemap_priority";
import * as migration_20260701_pages_published_at from "./20260701_pages_published_at";
import * as migration_20260705_drop_pages_date_value from "./20260705_drop_pages_date_value";

export const migrations = [
  {
    up: migration_20260614_151841_initial.up,
    down: migration_20260614_151841_initial.down,
    name: "20260614_151841_initial",
  },
  {
    up: migration_20260614_152028_initial.up,
    down: migration_20260614_152028_initial.down,
    name: "20260614_152028_initial",
  },
  {
    up: migration_20260617_184211_pages_drafts.up,
    down: migration_20260617_184211_pages_drafts.down,
    name: "20260617_184211_pages_drafts",
  },
  {
    up: migration_20260619_pages_jsonld.up,
    down: migration_20260619_pages_jsonld.down,
    name: "20260619_pages_jsonld",
  },
  {
    up: migration_20260620_pages_sitemap_priority.up,
    down: migration_20260620_pages_sitemap_priority.down,
    name: "20260620_pages_sitemap_priority",
  },
  {
    up: migration_20260701_pages_published_at.up,
    down: migration_20260701_pages_published_at.down,
    name: "20260701_pages_published_at",
  },
  {
    up: migration_20260705_drop_pages_date_value.up,
    down: migration_20260705_drop_pages_date_value.down,
    name: "20260705_drop_pages_date_value",
  },
];
