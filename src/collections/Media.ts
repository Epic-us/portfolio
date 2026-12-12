import path from "node:path";
import type { CollectionConfig } from "payload";
import { authenticated } from "@/access/authenticated";

export const Media: CollectionConfig = {
  slug: "media",
  labels: {
    singular: "Файл",
    plural: "Медиа и документы",
  },
  admin: {
    useAsTitle: "alt",
    group: "Контент",
  },
  access: {
    read: () => true,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  upload: {
    staticDir: path.resolve("media"),
    mimeTypes: [
      // No SVG or XML: uploads are served from the admin's origin, and those
      // formats can carry scripts (stored XSS against the admin session).
      "image/png",
      "image/jpeg",
      "image/webp",
      "image/gif",
      "image/avif",
      "application/pdf",
      "application/json",
      "application/yaml",
      "text/yaml",
      "text/plain",
    ],
    imageSizes: [
      { name: "card", width: 960, height: 640, position: "centre" },
      { name: "preview", width: 1600, height: 1000, position: "centre" },
    ],
  },
  fields: [
    {
      name: "alt",
      label: "Описание файла",
      type: "text",
      required: true,
      localized: true,
    },
    {
      name: "caption",
      label: "Подпись",
      type: "textarea",
      localized: true,
    },
  ],
};
