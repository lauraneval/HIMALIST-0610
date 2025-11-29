import { createAdminClient } from "@/utils/auth";
import { revalidatePath } from "next/cache";
import { handleDuplicateError, catchActionError } from "@/lib/helpers";

export async function simpleInsert(table: string, data: unknown, path: string) {
    try {
        const supabase = await createAdminClient();
        const { error } = await supabase.from(table).insert(data);

        if (error)
            return handleDuplicateError(error, table) ?? {
                status: "error",
                message: `Failed to add ${table}`,
            };

        revalidatePath(path);
        return { status: "success", message: `${capitalize(table)} added successfully` };
    } catch (err) {
        return catchActionError(err);
    }
}

export async function simpleUpdate(table: string, id: number, data: unknown, path: string) {
    try {
        const supabase = await createAdminClient();
        const { error } = await supabase.from(table).update(data).eq("id", id);

        if (error)
            return { status: "error", message: `Failed to update ${table}` };

        revalidatePath(path);
        return { status: "success", message: `${capitalize(table)} updated successfully` };
    } catch (err) {
        return catchActionError(err);
    }
}

export async function simpleDelete(table: string, id: number, path: string) {
    try {
        const supabase = await createAdminClient();
        const { error } = await supabase.from(table).delete().eq("id", id);

        if (error)
            return { status: "error", message: `Failed to delete ${table}` };

        revalidatePath(path);
        return { status: "success", message: `${capitalize(table)} deleted successfully` };
    } catch (err) {
        return catchActionError(err);
    }
}

function capitalize(str: string) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}
