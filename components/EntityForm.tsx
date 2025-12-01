"use client";

import { DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import type { ActionResponse } from "@/lib/types";

type EntityFormProps = {
    mode: "add" | "update";
    entityName: string;
    entityDisplayName: string;
    onSuccess: () => void;
    onSubmit: (formData: FormData) => Promise<ActionResponse>;
    initialValue?: string;
    entityId?: number;
    placeholder?: {
        add?: string;
        update?: string;
    };
};

/**
 * Generic Entity Form component untuk Add dan Update
 * Menghilangkan duplikasi di InsertGenreForm, InsertStudioForm, UpdateGenreForm, UpdateStudioForm
 */
export default function EntityForm({
    mode,
    entityName,
    entityDisplayName,
    onSuccess,
    onSubmit,
    initialValue,
    entityId,
    placeholder,
}: EntityFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const formData = new FormData(e.currentTarget);
            const result = await onSubmit(formData);

            if (result.status === "error" || result.status === "warning") {
                toast.error(result.message);
            } else {
                toast.success(result.message);
                onSuccess();
            }
        } catch (error) {
            toast.error("An unexpected error occurred");
            console.error(`${mode === "add" ? "Add" : "Update"} ${entityName} error:`, error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const defaultPlaceholder = {
        add: `Type ${entityName} name`,
        update: `Insert new ${entityName} name`,
    };

    const placeholders = {
        add: placeholder?.add || defaultPlaceholder.add,
        update: placeholder?.update || defaultPlaceholder.update,
    };

    return (
        <DialogContent className="w-full max-w-[calc(100vw-2rem)] sm:max-w-md bg-[#1e1e1e] border border-muted text-foreground p-6 rounded-lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <DialogHeader className="text-left">
                    <DialogTitle className="text-lg sm:text-xl text-center md:text-left xl:text-left">
                        {mode === "add" ? `Add ${entityDisplayName}` : `Update ${entityDisplayName}`}
                    </DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground text-center md:text-left xl:text-left">
                        {mode === "add"
                            ? `Insert new ${entityName} row`
                            : `Edit the name for ${entityName}: ${initialValue || ""}`}
                    </DialogDescription>
                </DialogHeader>

                <div className="grid w-full gap-4">
                    <div className="grid w-full gap-1.5">
                        <Label htmlFor="name">{mode === "add" ? "Name" : "New name"}</Label>
                        <Input
                            id="name"
                            name="name"
                            placeholder={mode === "add" ? placeholders.add : placeholders.update}
                            required
                            defaultValue={initialValue}
                            disabled={isSubmitting}
                            className="bg-[#1e1e1e] border-muted text-foreground focus:ring-secondary focus:border-secondary"
                        />
                        {mode === "update" && entityId && (
                            <input type="hidden" name="id" value={entityId} />
                        )}
                    </div>
                </div>

                <DialogFooter className="gap-2 sm:gap-0 flex-col sm:flex-row mt-2">
                    <DialogClose asChild>
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full sm:w-auto cursor-pointer border border-secondary hover:bg-muted-foreground hover:text-background hover:border-foreground text-foreground"
                            disabled={isSubmitting}
                        >
                            Cancel
                        </Button>
                    </DialogClose>
                    <Button
                        type="submit"
                        variant="secondary"
                        className="w-full sm:w-auto cursor-pointer hover:bg-secondary-hover text-foreground"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (mode === "add" ? "Adding..." : "Updating...") : (mode === "add" ? "Add" : "Update")}
                    </Button>
                </DialogFooter>
            </form>
        </DialogContent>
    );
}




