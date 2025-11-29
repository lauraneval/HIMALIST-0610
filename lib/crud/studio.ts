import { simpleInsert, simpleUpdate, simpleDelete } from "./common";

export const studioCrud = {
    create: async (formData: FormData) => {
        const name = formData.get("name") as string;
        if (!name?.trim()) return { status: "error", message: "Studio name is required" };

        return simpleInsert("studio", { name: name.trim() }, "/admin/studio");
    },

    update: async (formData: FormData) => {
        const id = Number(formData.get("id"));
        const name = formData.get("name") as string;

        if (!id) return { status: "error", message: "Invalid ID" };
        if (!name?.trim()) return { status: "error", message: "Studio name is required" };

        return simpleUpdate("studio", id, { name: name.trim() }, "/admin/studio");
    },

    delete: async (id: number) => {
        if (!id || id <= 0) return { status: "error", message: "Invalid ID" };

        return simpleDelete("studio", id, "/admin/studio");
    },
};
