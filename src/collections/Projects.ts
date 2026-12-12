import { slugField, type CollectionConfig } from "payload";
import { authenticated } from "@/access/authenticated";
import { publishedOrAuthenticated } from "@/access/published-or-authenticated";
import { Artifact } from "@/blocks/Artifact";
import { defaultProjectStage, projectPlatforms, projectStages } from "@/lib/project-taxonomy";

export const Projects: CollectionConfig = {
  slug: "projects",
  labels: {
    singular: "Проект",
    plural: "Проекты",
  },
  admin: {
    useAsTitle: "title",
    group: "Портфолио",
    defaultColumns: ["gridPosition", "title", "stage", "platforms", "updatedAt"],
  },
  defaultSort: "gridPosition",
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  versions: {
    drafts: {
      autosave: { interval: 1500 },
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
  fields: [
    {
      name: "title",
      label: "Название",
      type: "text",
      required: true,
      localized: true,
    },
    slugField({
      slugify: ({ valueToSlugify }) => valueToSlugify?.normalize("NFKC").toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, ""),
      overrides: (row) => ({
        ...row,
        fields: row.fields.map((field) => "name" in field && field.name === "slug"
          ? { ...field, label: "Адрес страницы" }
          : field),
      }),
    }),
    {
      name: "eyebrow",
      label: "Подпись на главной",
      type: "text",
      required: true,
      localized: true,
      defaultValue: "Проект",
      admin: { description: "Короткая строка над названием в карточке на главной. На странице проектов вместо неё показываются платформы и статус." },
    },
    {
      name: "gridPosition",
      label: "Место в сетке",
      type: "number",
      min: 1,
      index: true,
      admin: {
        position: "sidebar",
        step: 1,
        description: "1 — первый проект на странице. Чем больше число, тем ниже. Без номера проект встаёт в конец, после пронумерованных.",
      },
    },
    {
      name: "stage",
      label: "Статус проекта",
      type: "select",
      required: true,
      defaultValue: defaultProjectStage,
      options: projectStages.map(({ value, label }) => ({ value, label })),
      admin: { position: "sidebar" },
    },
    {
      name: "platforms",
      label: "Платформы",
      type: "select",
      hasMany: true,
      options: projectPlatforms.map(({ value, label }) => ({ value, label })),
      admin: {
        position: "sidebar",
        description: "Определяют вкладку на странице проектов: веб и десктоп, мобильные или инфраструктура. Можно выбрать несколько.",
      },
    },
    {
      name: "excerpt",
      label: "Краткое описание",
      type: "textarea",
      required: true,
      localized: true,
      maxLength: 260,
      admin: { description: "В карточке видны первые две строки — около 140 символов." },
    },
    {
      type: "tabs",
      tabs: [
        {
          label: "Описание",
          fields: [
            {
              name: "description",
              label: "Подробное описание",
              type: "textarea",
              localized: true,
            },
            {
              name: "collapseDescription",
              label: "Показывать подробности по кнопке «Развернуть описание»",
              type: "checkbox",
              defaultValue: true,
            },
          ],
        },
        {
          label: "Экраны",
          fields: [
            {
              name: "screens",
              type: "array",
              labels: { singular: "Экран", plural: "Экраны" },
              fields: [
                {
                  name: "image",
                  label: "Изображение",
                  type: "upload",
                  relationTo: "media",
                  required: true,
                  filterOptions: {
                    mimeType: { in: ["image/avif", "image/gif", "image/jpeg", "image/png", "image/webp"] },
                  },
                },
                { name: "caption", label: "Подпись", type: "text", localized: true },
                { name: "description", label: "Описание экрана", type: "textarea", localized: true },
                {
                  name: "size",
                  label: "Размер на странице",
                  type: "select",
                  admin: { description: "На телефоне каждый экран занимает всю ширину." },
                  required: true,
                  defaultValue: "medium",
                  options: [
                    { label: "Малый · треть строки", value: "small" },
                    { label: "Средний · половина строки", value: "medium" },
                    { label: "Широкий · вся строка", value: "wide" },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Дополнительно",
          fields: [
            {
              name: "caseStudy",
              label: "Содержание кейса",
              type: "group",
              fields: [
                { name: "problem", label: "Исходная ситуация", type: "textarea", localized: true },
                { name: "solution", label: "Что спроектировано", type: "textarea", localized: true },
                { name: "role", label: "Моя зона ответственности", type: "textarea", localized: true },
              ],
            },
            {
              name: "skills",
              label: "Навыки и технологии",
              type: "relationship",
              relationTo: "skills",
              hasMany: true,
            },
            { name: "artifacts", label: "Артефакты", type: "blocks", blocks: [Artifact] },
            { name: "cover", label: "Обложка", type: "upload", relationTo: "media" },
            { name: "repoUrl", label: "GitHub", type: "text" },
            { name: "demoUrl", label: "Демо / Figma", type: "text" },
          ],
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "year",
          label: "Год",
          type: "number",
          required: true,
          min: 2000,
          max: 2100,
          defaultValue: () => new Date().getFullYear(),
          admin: { width: "33%" },
        },
        {
          name: "accent",
          label: "Акцентный цвет",
          type: "text",
          defaultValue: "#6ee7b7",
          required: true,
          admin: { width: "33%" },
          validate: (value: string | null | undefined) =>
            !value || /^#[0-9a-fA-F]{6}$/.test(value) || "Введите цвет в формате #6ee7b7",
        },
        {
          name: "featured",
          label: "На главной",
          type: "checkbox",
          defaultValue: false,
          admin: { width: "17%" },
        },
        {
          name: "isDemo",
          label: "Пет-проект",
          type: "checkbox",
          defaultValue: true,
          admin: { width: "17%" },
        },
      ],
    },
  ],
};
