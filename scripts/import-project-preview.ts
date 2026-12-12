import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { getPayload, type Payload } from "payload";
import { z } from "zod";
import config from "../payload.config";
import { defaultProjectStage, projectPlatforms, projectStages } from "../src/lib/project-taxonomy";

const previewScreen = z.object({
  filename: z.string().regex(/^[a-z0-9-]+\.webp$/),
  alt: z.string().min(1),
  caption: z.string(),
  description: z.string().optional(),
  size: z.enum(["small", "medium", "wide"]),
});

const previewProject = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  eyebrow: z.string().min(1),
  excerpt: z.string().min(1).max(260),
  stage: z.enum(projectStages.map(({ value }) => value)).default(defaultProjectStage),
  platforms: z.array(z.enum(projectPlatforms.map(({ value }) => value))).default([]),
  gridPosition: z.number().int().positive().optional(),
  description: z.string(),
  featured: z.boolean(),
  isDemo: z.boolean(),
  skills: z.array(z.string().min(1)),
  screens: z.array(previewScreen),
  repoUrl: z.url().optional(),
  demoUrl: z.url().optional(),
});

const assets = path.resolve(".design/projects-2026-preview/assets");
const locale = "ru" as const;

async function findOrCreateSkill(payload: Payload, title: string): Promise<number> {
  const slug = title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
  const { docs: [existing] } = await payload.find({
    collection: "skills",
    locale,
    depth: 0,
    limit: 1,
    where: { or: [{ title: { equals: title } }, { slug: { equals: slug } }] },
  });
  if (existing) return existing.id;

  const skill = await payload.create({ collection: "skills", locale, data: { title, slug, category: "tool" } });
  return skill.id;
}

async function findOrUploadScreen(payload: Payload, screen: z.infer<typeof previewScreen>): Promise<number> {
  const filename = `portfolio-2026-${screen.filename}`;
  const { docs: [existing] } = await payload.find({
    collection: "media",
    depth: 0,
    limit: 1,
    where: { filename: { equals: filename } },
  });
  if (existing) return existing.id;

  const data = await readFile(path.join(assets, screen.filename));
  const media = await payload.create({
    collection: "media",
    locale,
    data: { alt: screen.alt },
    file: { data, name: filename, mimetype: "image/webp", size: data.length },
  });
  return media.id;
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("Укажите DATABASE_URL в окружении или в .env.");

  const action = process.argv[2];
  if (action !== undefined && action !== "publish") {
    throw new Error("Допустимая команда: npm run import:projects -- publish. Без аргумента создаются черновики.");
  }

  const projects = z.array(previewProject).parse(
    JSON.parse(await readFile(path.resolve("scripts/data/projects-2026.json"), "utf8")),
  );
  await Promise.all(projects.flatMap((project) => project.screens.map((screen) => access(path.join(assets, screen.filename)))));

  const payload = await getPayload({ config });
  let created = 0;
  const publish = action === "publish";

  try {
    for (const project of projects) {
      const { docs: [existing] } = await payload.find({
        collection: "projects",
        locale,
        depth: 0,
        limit: 1,
        draft: true,
        where: { slug: { equals: project.slug } },
      });
      if (existing) {
        console.log(`Пропущен существующий проект ${project.slug}`);
        continue;
      }

      const skills: number[] = [];
      for (const title of project.skills) skills.push(await findOrCreateSkill(payload, title));

      const screens = [];
      for (const { filename, alt, ...screen } of project.screens) {
        const image = await findOrUploadScreen(payload, { filename, alt, ...screen });
        screens.push({ ...screen, image });
      }

      const request = {
        collection: "projects" as const,
        locale,
        depth: 0,
        data: {
          ...project,
          year: 2026,
          accent: "#6ee7b7",
          _status: publish ? "published" as const : "draft" as const,
          skills,
          screens,
        },
      };
      if (publish) await payload.create(request);
      else await payload.create({ ...request, draft: true });
      created += 1;
      console.log(`${publish ? "Опубликован" : "Создан черновик"} ${project.slug}`);
    }
    console.log(`Добавлено ${created} из ${projects.length} проектов.`);
  } finally {
    await payload.destroy();
  }
}

await main();
