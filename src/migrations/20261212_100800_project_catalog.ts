import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_projects_platforms" AS ENUM('web', 'telegram', 'windows', 'extension', 'android', 'ios', 'server', 'cli');
  CREATE TYPE "public"."enum_projects_stage" AS ENUM('live', 'mvp', 'prototype', 'experiment', 'development');
  CREATE TYPE "public"."enum__projects_v_version_platforms" AS ENUM('web', 'telegram', 'windows', 'extension', 'android', 'ios', 'server', 'cli');
  CREATE TYPE "public"."enum__projects_v_version_stage" AS ENUM('live', 'mvp', 'prototype', 'experiment', 'development');
  CREATE TABLE "projects_platforms" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_projects_platforms",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_projects_v_version_platforms" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__projects_v_version_platforms",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  ALTER TABLE "projects" ADD COLUMN "grid_position" numeric;
  ALTER TABLE "projects" ADD COLUMN "stage" "enum_projects_stage" DEFAULT 'live';
  ALTER TABLE "_projects_v" ADD COLUMN "version_grid_position" numeric;
  ALTER TABLE "_projects_v" ADD COLUMN "version_stage" "enum__projects_v_version_stage" DEFAULT 'live';
  ALTER TABLE "projects_platforms" ADD CONSTRAINT "projects_platforms_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_platforms" ADD CONSTRAINT "_projects_v_version_platforms_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_platforms_order_idx" ON "projects_platforms" USING btree ("order");
  CREATE INDEX "projects_platforms_parent_idx" ON "projects_platforms" USING btree ("parent_id");
  CREATE INDEX "_projects_v_version_platforms_order_idx" ON "_projects_v_version_platforms" USING btree ("order");
  CREATE INDEX "_projects_v_version_platforms_parent_idx" ON "_projects_v_version_platforms" USING btree ("parent_id");
  CREATE INDEX "projects_grid_position_idx" ON "projects" USING btree ("grid_position");
  CREATE INDEX "_projects_v_version_version_grid_position_idx" ON "_projects_v" USING btree ("version_grid_position");`)

  // Начальная раскладка для уже опубликованных проектов. Дальше всё меняется в админке.
  await db.execute(sql`
  CREATE TEMP TABLE "project_catalog_seed" ("slug" varchar, "pos" integer, "stage" varchar, "platforms" varchar[]);
  INSERT INTO "project_catalog_seed" VALUES
    ('tgshop', 1, 'live', ARRAY['web', 'telegram']),
    ('prague-rentals', 2, 'live', ARRAY['web']),
    ('cb-rates', 3, 'live', ARRAY['android']),
    ('debindicator', 4, 'live', ARRAY['server']),
    ('clock', 5, 'mvp', ARRAY['android']),
    ('pills-watcher', 6, 'mvp', ARRAY['android']),
    ('dove-chat', 7, 'mvp', ARRAY['windows', 'android']),
    ('price-per-unit', 8, 'prototype', ARRAY['extension']),
    ('armchair-experts', 9, 'experiment', ARRAY['web']),
    ('ops', 10, 'live', ARRAY['cli']),
    ('setupb2b', 11, 'development', ARRAY['web', 'telegram']),
    ('train-hard', 12, 'development', ARRAY['web', 'telegram']);

  UPDATE "projects" AS p
    SET "grid_position" = s."pos", "stage" = s."stage"::"enum_projects_stage"
    FROM "project_catalog_seed" AS s WHERE p."slug" = s."slug";

  INSERT INTO "projects_platforms" ("order", "parent_id", "value")
    SELECT u."ord", p."id", u."val"::"enum_projects_platforms"
    FROM "project_catalog_seed" AS s
    JOIN "projects" AS p ON p."slug" = s."slug"
    CROSS JOIN LATERAL unnest(s."platforms") WITH ORDINALITY AS u("val", "ord");

  UPDATE "_projects_v" AS v
    SET "version_grid_position" = s."pos", "version_stage" = s."stage"::"enum__projects_v_version_stage"
    FROM "project_catalog_seed" AS s, "projects" AS p
    WHERE p."slug" = s."slug" AND v."parent_id" = p."id" AND v."latest" = true;

  INSERT INTO "_projects_v_version_platforms" ("order", "parent_id", "value")
    SELECT u."ord", v."id", u."val"::"enum__projects_v_version_platforms"
    FROM "project_catalog_seed" AS s
    JOIN "projects" AS p ON p."slug" = s."slug"
    JOIN "_projects_v" AS v ON v."parent_id" = p."id" AND v."latest" = true
    CROSS JOIN LATERAL unnest(s."platforms") WITH ORDINALITY AS u("val", "ord");

  DROP TABLE "project_catalog_seed";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects_platforms" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_platforms" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "projects_platforms" CASCADE;
  DROP TABLE "_projects_v_version_platforms" CASCADE;
  DROP INDEX "projects_grid_position_idx";
  DROP INDEX "_projects_v_version_version_grid_position_idx";
  ALTER TABLE "projects" DROP COLUMN "grid_position";
  ALTER TABLE "projects" DROP COLUMN "stage";
  ALTER TABLE "_projects_v" DROP COLUMN "version_grid_position";
  ALTER TABLE "_projects_v" DROP COLUMN "version_stage";
  DROP TYPE "public"."enum_projects_platforms";
  DROP TYPE "public"."enum_projects_stage";
  DROP TYPE "public"."enum__projects_v_version_platforms";
  DROP TYPE "public"."enum__projects_v_version_stage";`)
}
