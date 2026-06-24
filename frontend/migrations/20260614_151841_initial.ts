import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_landing_services_icon" AS ENUM('wrench', 'zap', 'hammer', 'package', 'sparkles', 'truck', 'paintbrush', 'monitor', 'shopping-bag');
  CREATE TYPE "public"."enum_landing_provider_cards_color_var" AS ENUM('--clay', '--plum', '--sage');
  CREATE TYPE "public"."enum_sf_page_providers_tags_variant" AS ENUM('clay', 'plum', 'sage');
  CREATE TYPE "public"."enum_sf_page_providers_color_var" AS ENUM('--clay', '--plum', '--sage');
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "posts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"description" varchar,
  	"author" varchar DEFAULT 'Girl''s Girl',
  	"reviewer" varchar,
  	"version" varchar DEFAULT 'v1',
  	"html" varchar NOT NULL,
  	"published" boolean DEFAULT false,
  	"seo_noindex" boolean DEFAULT false,
  	"published_at" timestamp(3) with time zone,
  	"scheduled_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"meta_description" varchar,
  	"date_label" varchar DEFAULT 'Effective date',
  	"date_value" varchar,
  	"html" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer,
  	"media_id" integer,
  	"posts_id" integer,
  	"pages_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "landing_nav_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"href" varchar NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "landing_footer_links_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"href" varchar NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "landing_footer_links_platform" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"href" varchar NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "landing_footer_links_legal" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"href" varchar NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "landing_trust_badges" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "landing_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "landing_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"icon" "enum_landing_services_icon" NOT NULL
  );
  
  CREATE TABLE "landing_how_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"number" varchar NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar NOT NULL
  );
  
  CREATE TABLE "landing_safety_checks" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar NOT NULL
  );
  
  CREATE TABLE "landing_safety_card_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"status" varchar NOT NULL
  );
  
  CREATE TABLE "landing_pro_perks" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "landing_provider_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"initial" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"role" varchar NOT NULL,
  	"location" varchar NOT NULL,
  	"rating" varchar NOT NULL,
  	"meta" varchar NOT NULL,
  	"color_var" "enum_landing_provider_cards_color_var" NOT NULL
  );
  
  CREATE TABLE "landing" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_badge" varchar DEFAULT 'Women Supporting Women',
  	"hero_title" varchar DEFAULT 'Get Things Done with a Girl''s Girl',
  	"hero_subtitle" varchar,
  	"cta_title" varchar DEFAULT 'Ready to Join?',
  	"cta_body" varchar,
  	"footer_tagline" varchar DEFAULT 'Home help, handled by women. Verified, trusted, booked in minutes.',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "sf_page_service_filters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"slug" varchar NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "sf_page_neighborhoods" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"slug" varchar NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "sf_page_sort_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "sf_page_providers_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"variant" "enum_sf_page_providers_tags_variant" NOT NULL
  );
  
  CREATE TABLE "sf_page_providers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"initial" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"role" varchar NOT NULL,
  	"service_slug" varchar NOT NULL,
  	"neighborhood_slug" varchar NOT NULL,
  	"neighborhood_label" varchar NOT NULL,
  	"rating" numeric NOT NULL,
  	"jobs" numeric NOT NULL,
  	"rate_per_hour" numeric NOT NULL,
  	"color_var" "enum_sf_page_providers_color_var" NOT NULL
  );
  
  CREATE TABLE "sf_page_internal_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"href" varchar NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "sf_page_hood_browse" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"slug" varchar NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "sf_page_seo_prose" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"body" varchar NOT NULL
  );
  
  CREATE TABLE "sf_page_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  CREATE TABLE "sf_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"city_name" varchar DEFAULT 'San Francisco' NOT NULL,
  	"city_slug" varchar DEFAULT 'sf' NOT NULL,
  	"city_state" varchar DEFAULT 'CA' NOT NULL,
  	"page_title" varchar,
  	"page_subtitle" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "landing_nav_links" ADD CONSTRAINT "landing_nav_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."landing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "landing_footer_links_services" ADD CONSTRAINT "landing_footer_links_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."landing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "landing_footer_links_platform" ADD CONSTRAINT "landing_footer_links_platform_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."landing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "landing_footer_links_legal" ADD CONSTRAINT "landing_footer_links_legal_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."landing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "landing_trust_badges" ADD CONSTRAINT "landing_trust_badges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."landing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "landing_stats" ADD CONSTRAINT "landing_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."landing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "landing_services" ADD CONSTRAINT "landing_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."landing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "landing_how_steps" ADD CONSTRAINT "landing_how_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."landing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "landing_safety_checks" ADD CONSTRAINT "landing_safety_checks_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."landing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "landing_safety_card_rows" ADD CONSTRAINT "landing_safety_card_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."landing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "landing_pro_perks" ADD CONSTRAINT "landing_pro_perks_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."landing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "landing_provider_cards" ADD CONSTRAINT "landing_provider_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."landing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sf_page_service_filters" ADD CONSTRAINT "sf_page_service_filters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sf_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sf_page_neighborhoods" ADD CONSTRAINT "sf_page_neighborhoods_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sf_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sf_page_sort_options" ADD CONSTRAINT "sf_page_sort_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sf_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sf_page_providers_tags" ADD CONSTRAINT "sf_page_providers_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sf_page_providers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sf_page_providers" ADD CONSTRAINT "sf_page_providers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sf_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sf_page_internal_links" ADD CONSTRAINT "sf_page_internal_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sf_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sf_page_hood_browse" ADD CONSTRAINT "sf_page_hood_browse_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sf_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sf_page_seo_prose" ADD CONSTRAINT "sf_page_seo_prose_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sf_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sf_page_faq" ADD CONSTRAINT "sf_page_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sf_page"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE UNIQUE INDEX "posts_slug_idx" ON "posts" USING btree ("slug");
  CREATE INDEX "posts_updated_at_idx" ON "posts" USING btree ("updated_at");
  CREATE INDEX "posts_created_at_idx" ON "posts" USING btree ("created_at");
  CREATE UNIQUE INDEX "pages_slug_idx" ON "pages" USING btree ("slug");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_posts_id_idx" ON "payload_locked_documents_rels" USING btree ("posts_id");
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "landing_nav_links_order_idx" ON "landing_nav_links" USING btree ("_order");
  CREATE INDEX "landing_nav_links_parent_id_idx" ON "landing_nav_links" USING btree ("_parent_id");
  CREATE INDEX "landing_footer_links_services_order_idx" ON "landing_footer_links_services" USING btree ("_order");
  CREATE INDEX "landing_footer_links_services_parent_id_idx" ON "landing_footer_links_services" USING btree ("_parent_id");
  CREATE INDEX "landing_footer_links_platform_order_idx" ON "landing_footer_links_platform" USING btree ("_order");
  CREATE INDEX "landing_footer_links_platform_parent_id_idx" ON "landing_footer_links_platform" USING btree ("_parent_id");
  CREATE INDEX "landing_footer_links_legal_order_idx" ON "landing_footer_links_legal" USING btree ("_order");
  CREATE INDEX "landing_footer_links_legal_parent_id_idx" ON "landing_footer_links_legal" USING btree ("_parent_id");
  CREATE INDEX "landing_trust_badges_order_idx" ON "landing_trust_badges" USING btree ("_order");
  CREATE INDEX "landing_trust_badges_parent_id_idx" ON "landing_trust_badges" USING btree ("_parent_id");
  CREATE INDEX "landing_stats_order_idx" ON "landing_stats" USING btree ("_order");
  CREATE INDEX "landing_stats_parent_id_idx" ON "landing_stats" USING btree ("_parent_id");
  CREATE INDEX "landing_services_order_idx" ON "landing_services" USING btree ("_order");
  CREATE INDEX "landing_services_parent_id_idx" ON "landing_services" USING btree ("_parent_id");
  CREATE INDEX "landing_how_steps_order_idx" ON "landing_how_steps" USING btree ("_order");
  CREATE INDEX "landing_how_steps_parent_id_idx" ON "landing_how_steps" USING btree ("_parent_id");
  CREATE INDEX "landing_safety_checks_order_idx" ON "landing_safety_checks" USING btree ("_order");
  CREATE INDEX "landing_safety_checks_parent_id_idx" ON "landing_safety_checks" USING btree ("_parent_id");
  CREATE INDEX "landing_safety_card_rows_order_idx" ON "landing_safety_card_rows" USING btree ("_order");
  CREATE INDEX "landing_safety_card_rows_parent_id_idx" ON "landing_safety_card_rows" USING btree ("_parent_id");
  CREATE INDEX "landing_pro_perks_order_idx" ON "landing_pro_perks" USING btree ("_order");
  CREATE INDEX "landing_pro_perks_parent_id_idx" ON "landing_pro_perks" USING btree ("_parent_id");
  CREATE INDEX "landing_provider_cards_order_idx" ON "landing_provider_cards" USING btree ("_order");
  CREATE INDEX "landing_provider_cards_parent_id_idx" ON "landing_provider_cards" USING btree ("_parent_id");
  CREATE INDEX "sf_page_service_filters_order_idx" ON "sf_page_service_filters" USING btree ("_order");
  CREATE INDEX "sf_page_service_filters_parent_id_idx" ON "sf_page_service_filters" USING btree ("_parent_id");
  CREATE INDEX "sf_page_neighborhoods_order_idx" ON "sf_page_neighborhoods" USING btree ("_order");
  CREATE INDEX "sf_page_neighborhoods_parent_id_idx" ON "sf_page_neighborhoods" USING btree ("_parent_id");
  CREATE INDEX "sf_page_sort_options_order_idx" ON "sf_page_sort_options" USING btree ("_order");
  CREATE INDEX "sf_page_sort_options_parent_id_idx" ON "sf_page_sort_options" USING btree ("_parent_id");
  CREATE INDEX "sf_page_providers_tags_order_idx" ON "sf_page_providers_tags" USING btree ("_order");
  CREATE INDEX "sf_page_providers_tags_parent_id_idx" ON "sf_page_providers_tags" USING btree ("_parent_id");
  CREATE INDEX "sf_page_providers_order_idx" ON "sf_page_providers" USING btree ("_order");
  CREATE INDEX "sf_page_providers_parent_id_idx" ON "sf_page_providers" USING btree ("_parent_id");
  CREATE INDEX "sf_page_internal_links_order_idx" ON "sf_page_internal_links" USING btree ("_order");
  CREATE INDEX "sf_page_internal_links_parent_id_idx" ON "sf_page_internal_links" USING btree ("_parent_id");
  CREATE INDEX "sf_page_hood_browse_order_idx" ON "sf_page_hood_browse" USING btree ("_order");
  CREATE INDEX "sf_page_hood_browse_parent_id_idx" ON "sf_page_hood_browse" USING btree ("_parent_id");
  CREATE INDEX "sf_page_seo_prose_order_idx" ON "sf_page_seo_prose" USING btree ("_order");
  CREATE INDEX "sf_page_seo_prose_parent_id_idx" ON "sf_page_seo_prose" USING btree ("_parent_id");
  CREATE INDEX "sf_page_faq_order_idx" ON "sf_page_faq" USING btree ("_order");
  CREATE INDEX "sf_page_faq_parent_id_idx" ON "sf_page_faq" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "posts" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "landing_nav_links" CASCADE;
  DROP TABLE "landing_footer_links_services" CASCADE;
  DROP TABLE "landing_footer_links_platform" CASCADE;
  DROP TABLE "landing_footer_links_legal" CASCADE;
  DROP TABLE "landing_trust_badges" CASCADE;
  DROP TABLE "landing_stats" CASCADE;
  DROP TABLE "landing_services" CASCADE;
  DROP TABLE "landing_how_steps" CASCADE;
  DROP TABLE "landing_safety_checks" CASCADE;
  DROP TABLE "landing_safety_card_rows" CASCADE;
  DROP TABLE "landing_pro_perks" CASCADE;
  DROP TABLE "landing_provider_cards" CASCADE;
  DROP TABLE "landing" CASCADE;
  DROP TABLE "sf_page_service_filters" CASCADE;
  DROP TABLE "sf_page_neighborhoods" CASCADE;
  DROP TABLE "sf_page_sort_options" CASCADE;
  DROP TABLE "sf_page_providers_tags" CASCADE;
  DROP TABLE "sf_page_providers" CASCADE;
  DROP TABLE "sf_page_internal_links" CASCADE;
  DROP TABLE "sf_page_hood_browse" CASCADE;
  DROP TABLE "sf_page_seo_prose" CASCADE;
  DROP TABLE "sf_page_faq" CASCADE;
  DROP TABLE "sf_page" CASCADE;
  DROP TYPE "public"."enum_landing_services_icon";
  DROP TYPE "public"."enum_landing_provider_cards_color_var";
  DROP TYPE "public"."enum_sf_page_providers_tags_variant";
  DROP TYPE "public"."enum_sf_page_providers_color_var";`)
}
