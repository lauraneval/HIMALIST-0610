// Menandakan komponen ini dijalankan di sisi klien
"use client"

// Mengimpor hook useTheme dari next-themes
import { useTheme } from "next-themes"
// Mengimpor Toaster dari library sonner
import { Toaster as Sonner } from "sonner"

// Mendefinisikan tipe props Toaster
type ToasterProps = React.ComponentProps<typeof Sonner>

// Komponen Toaster
const Toaster = ({ ...props }: ToasterProps) => {
  // Mengambil theme dari hook, default ke 'system'
  const { theme = "system" } = useTheme()

  // Render komponen Sonner dengan konfigurasi custom
  return (
    <Sonner
      // Mengatur tema toast
      theme={theme as ToasterProps["theme"]}
      // Classname dasar
      className="toaster group"
      // Opsi toast
      toastOptions={{
        classNames: {
          // Styling container toast
          toast:
            "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
          // Styling deskripsi
          description: "group-[.toast]:text-muted-foreground",
          // Styling tombol aksi
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          // Styling tombol cancel
          cancelButton:
            "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
        },
      }}
      {...props}
    />
  )
}

// Ekspor komponen Toaster
export { Toaster }
