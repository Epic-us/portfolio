import type { CollectionConfig } from "payload";
import { Forbidden } from "payload";
import { authenticated } from "@/access/authenticated";

// Payload lets anyone create the very first user (the "create first user" screen
// and POST /api/users/first-register) while the users table is empty. On a public
// site that means whoever opens /admin first becomes the owner. Creating a user
// without being logged in is therefore refused unless the server explicitly
// opens the setup window with ALLOW_FIRST_USER_SIGNUP=true.
const firstUserSignupAllowed = () => process.env.ALLOW_FIRST_USER_SIGNUP === "true";

export const Users: CollectionConfig = {
  slug: "users",
  labels: {
    singular: "Пользователь",
    plural: "Пользователи",
  },
  auth: true,
  admin: {
    useAsTitle: "email",
    group: "Система",
  },
  access: {
    create: authenticated,
    read: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    beforeOperation: [
      ({ args, operation, req }) => {
        if (operation === "create" && !req.user && !firstUserSignupAllowed()) {
          throw new Forbidden(req.t);
        }
        return args;
      },
    ],
  },
  fields: [
    {
      name: "name",
      label: "Имя",
      type: "text",
      required: true,
    },
  ],
};
