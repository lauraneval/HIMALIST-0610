import { simpleInsert, simpleUpdate, simpleDelete } from "./common";

export const genreCrud = {
    async create(formData: FormData) {
        const name = formData.get("name") as string;
        if (!name?.trim()) return { status: "error", message: "Genre name is required" };

        return simpleInsert("genre", { name: name.trim() }, "/admin/genre");
    },

    async update(formData: FormData) {
        const id = Number(formData.get("id"));
        const name = formData.get("name") as string;

        if (!id) return { status: "error", message: "Invalid ID" };
        if (!name?.trim()) return { status: "error", message: "Genre name is required" };

        return simpleUpdate("genre", id, { name: name.trim() }, "/admin/genre");
    },

    async delete(id: number) {
        if (!id || id <= 0) return { status: "error", message: "Invalid ID" };

        return simpleDelete("genre", id, "/admin/genre");
    },
};
