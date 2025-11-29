"use client";

import { DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { handleAddGenre } from "@/actions/genre";
import { InsertGenreFormProps } from "@/lib/types";

export default function InsertGenreForm({ onSuccess }: InsertGenreFormProps){
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        try {
            const formData = new FormData(e.currentTarget);
            const result = await handleAddGenre(formData);

            if (result.status === "error" || result.status === "warning") {
                toast.error(result.message);
            } else {
                toast.success(result.message);
                onSuccess();
            }
        } catch (error) {
            toast.error("An unexpected error occurred");
            console.error("Add genre error:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <DialogContent className="w-full max-w-[calc(100vw-2rem)] sm:max-w-md bg-[#1e1e1e] border border-muted text-foreground p-6 rounded-lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <DialogHeader className="text-left">
                    <DialogTitle className="text-lg sm:text-xl text-center md:text-left xl:text-left">Add Genre</DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground text-center md:text-left xl:text-left">
                        Insert new genre row
                    </DialogDescription>
                </DialogHeader>
                
                <div className="grid w-full gap-4">
                    <div className="grid w-full gap-1.5">
                        <Label htmlFor="name">Name</Label>
                        <Input 
                            id="name" 
                            name="name" 
                            placeholder="Type genre name" 
                            required 
                            disabled={isSubmitting}
                            className="bg-[#1e1e1e] border-muted text-foreground focus:ring-secondary focus:border-secondary"
                        />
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
                        {isSubmitting ? "Adding..." : "Add"}
                    </Button>
                </DialogFooter>
            </form>
        </DialogContent>
    )
}