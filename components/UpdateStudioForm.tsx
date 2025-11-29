"use client";

import { DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { Studio, UpdateStudioFormProps } from "@/lib/types";
import { handleUpdateStudio } from "@/actions/studio";

export default function UpdateStudioForm({ studio, onSuccess }: UpdateStudioFormProps){
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        try {
            const formData = new FormData(e.currentTarget);
            const result = await handleUpdateStudio(formData);

            if (result.status === "error" || result.status === "warning") {
                toast.error(result.message);
            } else {
                toast.success(result.message);
                onSuccess();
            }
        } catch (error) {
            toast.error("An unexpected error occurred");
            console.error("Update studio error:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        // PERBAIKAN RESPONSIF: Layout Dialog
        <DialogContent className="w-full max-w-[calc(100vw-2rem)] sm:max-w-md bg-[#1e1e1e] border border-muted text-foreground p-6 rounded-lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <DialogHeader className="text-left">
                    <DialogTitle className="text-lg sm:text-xl text-center md:text-left xl:text-left">Update Studio</DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground text-center md:text-left xl:text-left">
                        Edit the name for studio: {studio.name}
                    </DialogDescription>
                </DialogHeader>
                
                <div className="grid w-full gap-4">
                    <div className="grid w-full gap-1.5">
                        <Label htmlFor="name">New name</Label>
                        <Input 
                            id="name" 
                            name="name" 
                            placeholder="Insert new studio name" 
                            required 
                            defaultValue={studio.name} 
                            disabled={isSubmitting}
                            // Styling konsisten
                            className="bg-[#1e1e1e] border-muted text-foreground focus:ring-secondary focus:border-secondary"
                        />
                        <input type="hidden" name="id" value={studio.id} />
                    </div>
                </div>

                {/* Footer Responsif */}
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
                        {isSubmitting ? "Updating..." : "Update"}
                    </Button>
                </DialogFooter>
            </form>
        </DialogContent>
    );
}