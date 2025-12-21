// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor komponen InsertStudioForm
import InsertStudioForm from "@/components/InsertStudioForm";
// Mengimpor komponen UpdateStudioForm
import UpdateStudioForm from "@/components/UpdateStudioForm";
// Mengimpor komponen DeleteStudioDialog
import DeleteStudioDialog from "@/components/DeleteStudioDialog";
// Mengimpor komponen Button
import { Button } from "@/components/ui/button";
// Mengimpor komponen Dialog dan Trigger
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
// Mengimpor komponen Table dan sub-komponennya
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
// Mengimpor tipe Studio
import { Studio } from "@/lib/types";
// Mengimpor custom hook useAdminList
import { useAdminList } from "@/app/hooks/useAdminList";
// Mengimpor komponen AdminSearchBar
import { AdminSearchBar } from "@/components/AdminSearchBar";
// Mengimpor komponen ActionMenu
import { ActionMenu } from "@/components/ActionMenu";
// Mengimpor ikon Loader2
import { Loader2 } from "lucide-react";
// Mengimpor Toaster
import { Toaster } from "sonner";
// Mengimpor komponen PaginationControls
import { PaginationControls } from "@/components/PaginationControls";

// Halaman Manajemen Studio
export default function StudioList(){
    // Menggunakan custom hook useAdminList untuk manajemen state list
    const {
        data: studios, // Data studio
        loading, // Status loading
        totalPages, // Total halaman
        page, // Halaman saat ini
        onPageChange, // Fungsi ganti halaman
        search, // Query pencarian
        setSearch, // Fungsi set query pencarian
        createDialog, // State dialog create
        setCreateDialog, // Fungsi set dialog create
        selectedItem: selectedStudio, // Studio yang dipilih
        setSelectedItem: setSelectedStudio, // Fungsi set studio terpilih
        refetch: fetchStudio, // Fungsi refresh data
    } = useAdminList<Studio>({
        tableName: "studio", // Nama tabel
        searchColumn: "name", // Kolom pencarian
        itemsPerPage: 20, // Item per halaman
    });

    // Render halaman
    return (
        // Container utama
        <div className="container mx-auto py-8 px-4 md:px-8">
            {/* Toaster Notifikasi */}
            <Toaster richColors theme="dark" />
            
            {/* Header & Controls */}
            <div className="mb-6 w-full flex flex-col sm:flex-row justify-between items-center sm:items-center gap-4">
                {/* Judul */}
                <h1 className="text-3xl font-bold text-foreground text-center md:text-left w-full md:w-auto">Studio</h1>
                {/* Input Pencarian */}
                <AdminSearchBar
                    value={search}
                    onChange={setSearch}
                    placeholder="Search studios..."
                />
                {/* Tombol Add Studio */}
                <Dialog open={createDialog} onOpenChange={setCreateDialog}>
                    <DialogTrigger asChild>
                        <Button className="font-bold bg-secondary hover:bg-secondary-hover text-foreground w-full sm:w-auto">Add Studio</Button>
                    </DialogTrigger>
                    {/* Form Insert */}
                    <InsertStudioForm onSuccess={() => {
                        setCreateDialog(false);
                        fetchStudio();
                    }}/>
                </Dialog>
            </div>

            {/* Tabel dengan Scroll & Sticky Header */}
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
                             {loading ? (
                                // State Loading
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center text-muted-foreground py-10 h-[50vh]">
                                        <Loader2 className="animate-spin inline-block mr-2" /> Loading studios...
                                    </TableCell>
                                </TableRow>
                            ) : studios.length === 0 ? (
                                // State Kosong
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center text-muted-foreground py-10 h-[50vh]">
                                        No studios found{search ? ` matching "${search}"` : ''}.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                // Mapping Data Studio
                                studios.map((studio: Studio) => (
                                    <TableRow key={studio.id} className="border-b border-border hover:bg-muted/10 transition-colors">
                                        <TableCell className="font-medium">{studio.id}</TableCell>
                                        <TableCell>{studio.name}</TableCell>
                                        <TableCell className="text-right pr-4">
                                            {/* Menu Aksi */}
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

            {/* Dialogs Edit & Delete */}
            {selectedStudio && (
                <>
                    {/* Dialog Update */}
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

                    {/* Dialog Delete */}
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
