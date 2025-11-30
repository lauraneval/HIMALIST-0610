"use client";

import InsertStudioForm from "@/components/InsertStudioForm";
import UpdateStudioForm from "@/components/UpdateStudioForm";
import DeleteStudioDialog from "@/components/DeleteStudioDialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Studio } from "@/lib/types";
import { useAdminList } from "@/app/hooks/useAdminList";
import { AdminSearchBar } from "@/components/AdminSearchBar";
import { ActionMenu } from "@/components/ActionMenu";
import { Loader2 } from "lucide-react";
import { Toaster } from "sonner";
import { PaginationControls } from "@/components/PaginationControls";

export default function StudioList(){
    const {
        data: studios,
        loading,
        totalPages,
        page,
        onPageChange,
        search,
        setSearch,
        createDialog,
        setCreateDialog,
        selectedItem: selectedStudio,
        setSelectedItem: setSelectedStudio,
        refetch: fetchStudio,
    } = useAdminList<Studio>({
        tableName: "studio",
        searchColumn: "name",
        itemsPerPage: 20,
    });

    return (
        <div className="container mx-auto py-8 px-4 md:px-8">
            <Toaster richColors theme="dark" />
            <div className="mb-6 w-full flex flex-col sm:flex-row justify-between items-center sm:items-center gap-4">
                <h1 className="text-3xl font-bold text-foreground text-center md:text-left w-full md:w-auto">Studio</h1>
                <AdminSearchBar
                    value={search}
                    onChange={setSearch}
                    placeholder="Search studios..."
                />
                <Dialog open={createDialog} onOpenChange={setCreateDialog}>
                    <DialogTrigger asChild>
                        <Button className="font-bold bg-secondary hover:bg-secondary-hover text-foreground w-full sm:w-auto">Add Studio</Button>
                    </DialogTrigger>
                    <InsertStudioForm onSuccess={() => {
                        setCreateDialog(false);
                        fetchStudio();
                    }}/>
                </Dialog>
            </div>

            <div className="w-full border border-border rounded-lg shadow-lg overflow-hidden bg-[#1e1e1e]"> {/* Tambahkan background di wrapper */}
                <div className="max-h-[600px] overflow-y-auto scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent relative flex flex-col">
                    
                    {/* Gunakan tag <table> HTML biasa untuk kontrol sticky yang lebih baik */}
                    <table className="w-full caption-bottom text-sm text-left">
                        <TableHeader className="sticky top-0 z-20 bg-[#1e1e1e] shadow-sm">
                            <TableRow className="border-b border-border hover:bg-transparent">
                                <TableHead className="w-[100px] text-foreground font-bold">Id</TableHead>
                                <TableHead className="text-foreground font-bold">Name</TableHead>
                                <TableHead className="text-right text-foreground"></TableHead>
                            </TableRow>
                        </TableHeader>
                        
                        <TableBody>
                             {/* ... Isi TableBody sama seperti sebelumnya ... */}
                             {loading ? (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center text-muted-foreground py-10 h-[50vh]">
                                        <Loader2 className="animate-spin inline-block mr-2" /> Loading studios...
                                    </TableCell>
                                </TableRow>
                            ) : studios.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center text-muted-foreground py-10 h-[50vh]">
                                        No studios found{search ? ` matching "${search}"` : ''}.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                studios.map((studio: Studio) => (
                                    <TableRow key={studio.id} className="border-b border-border hover:bg-muted/10 transition-colors">
                                        <TableCell className="font-medium">{studio.id}</TableCell>
                                        <TableCell>{studio.name}</TableCell>
                                        <TableCell className="text-right pr-4">
                                            <ActionMenu
                                                item={studio}
                                                onEdit={(studio) => setSelectedStudio({ item: studio, action: 'edit' })}
                                                onDelete={(studio) => setSelectedStudio({ item: studio, action: 'delete' })}
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </table>
                </div>
                
                {/* Pagination */}
                {!loading && totalPages > 1 && (
                    <div> {/* Tambahkan bg juga di sini */}
                        <PaginationControls
                            currentPage={page}
                            totalPages={totalPages}
                            onPageChange={onPageChange}
                        />
                    </div>
                )}
            </div>

            {selectedStudio && (
                <>
                    <Dialog
                        open={selectedStudio.action === 'edit'}
                        onOpenChange={(open) => { if (!open) setSelectedStudio(null); }}
                    >
                        <UpdateStudioForm
                            studio={selectedStudio.item}
                            onSuccess={() => {
                                setSelectedStudio(null);
                                fetchStudio();
                            }}
                        />
                    </Dialog>

                    <DeleteStudioDialog
                        open={selectedStudio.action === 'delete'}
                        onOpenChange={(open) => { if (!open) setSelectedStudio(null); }}
                        onSuccess={() => {
                            fetchStudio();
                            setSelectedStudio(null);
                        }}
                        studio={selectedStudio.item}
                    />
                </>
            )}
        </div>
    );
}
