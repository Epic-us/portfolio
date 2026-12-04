import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_projects_screens_size" AS ENUM('small', 'medium', 'wide');
  CREATE TYPE "public"."enum__projects_v_version_screens_size" AS ENUM('small', 'medium', 'wide');
  CREATE TABLE "projects_screens" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "image_id" integer,
    "size" "enum_projects_screens_size" DEFAULT 'medium'
  );

  CREATE TABLE "projects_screens_locales" (
    "caption" varchar,
    "description" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" varchar NOT NULL
  );

  CREATE TABLE "_projects_v_version_screens" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "image_id" integer,
    "size" "enum__projects_v_version_screens_size" DEFAULT 'medium',
    "_uuid" varchar
  );

  CREATE TABLE "_projects_v_version_screens_locales" (
    "caption" varchar,
    "description" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" integer NOT NULL
  );

  ALTER TABLE "projects_locales" ALTER COLUMN "eyebrow" SET DEFAULT 'Проект';
  ALTER TABLE "_projects_v_locales" ALTER COLUMN "version_eyebrow" SET DEFAULT 'Проект';
  ALTER TABLE "projects" ADD COLUMN "generate_slug" boolean DEFAULT true;
  ALTER TABLE "projects" ADD COLUMN "collapse_description" boolean DEFAULT true;
  ALTER TABLE "projects_locales" ADD COLUMN "description" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_generate_slug" boolean DEFAULT true;
  ALTER TABLE "_projects_v" ADD COLUMN "version_collapse_description" boolean DEFAULT true;
  ALTER TABLE "_projects_v_locales" ADD COLUMN "version_description" varchar;
  UPDATE "projects" SET "generate_slug" = false WHERE "slug" IS NOT NULL;
  UPDATE "_projects_v" SET "version_generate_slug" = false WHERE "version_slug" IS NOT NULL;
  ALTER TABLE "projects_screens" ADD CONSTRAINT "projects_screens_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_screens" ADD CONSTRAINT "projects_screens_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_screens_locales" ADD CONSTRAINT "projects_screens_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_screens"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_screens" ADD CONSTRAINT "_projects_v_version_screens_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_version_screens" ADD CONSTRAINT "_projects_v_version_screens_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_screens_locales" ADD CONSTRAINT "_projects_v_version_screens_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_version_screens"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_screens_order_idx" ON "projects_screens" USING btree ("_order");
  CREATE INDEX "projects_screens_parent_id_idx" ON "projects_screens" USING btree ("_parent_id");
  CREATE INDEX "projects_screens_image_idx" ON "projects_screens" USING btree ("image_id");
  CREATE UNIQUE INDEX "projects_screens_locales_locale_parent_id_unique" ON "projects_screens_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_projects_v_version_screens_order_idx" ON "_projects_v_version_screens" USING btree ("_order");
  CREATE INDEX "_projects_v_version_screens_parent_id_idx" ON "_projects_v_version_screens" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_version_screens_image_idx" ON "_projects_v_version_screens" USING btree ("image_id");
  CREATE UNIQUE INDEX "_projects_v_version_screens_locales_locale_parent_id_unique" ON "_projects_v_version_screens_locales" USING btree ("_locale","_parent_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects_screens" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_screens_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_screens" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_screens_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "projects_screens" CASCADE;
  DROP TABLE "projects_screens_locales" CASCADE;
  DROP TABLE "_projects_v_version_screens" CASCADE;
  DROP TABLE "_projects_v_version_screens_locales" CASCADE;
  ALTER TABLE "projects_locales" ALTER COLUMN "eyebrow" DROP DEFAULT;
  ALTER TABLE "_projects_v_locales" ALTER COLUMN "version_eyebrow" DROP DEFAULT;
  ALTER TABLE "projects" DROP COLUMN "generate_slug";
  ALTER TABLE "projects" DROP COLUMN "collapse_description";
  ALTER TABLE "projects_locales" DROP COLUMN "description";
  ALTER TABLE "_projects_v" DROP COLUMN "version_generate_slug";
  ALTER TABLE "_projects_v" DROP COLUMN "version_collapse_description";
  ALTER TABLE "_projects_v_locales" DROP COLUMN "version_description";
  DROP TYPE "public"."enum_projects_screens_size";
  DROP TYPE "public"."enum__projects_v_version_screens_size";`)
}
