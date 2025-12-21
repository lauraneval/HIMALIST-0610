// Mengimpor React
import * as React from "react"
// Mengimpor utility cva dan VariantProps dari class-variance-authority untuk styling varian
import { cva, type VariantProps } from "class-variance-authority"

// Mengimpor utility cn
import { cn } from "@/lib/utils"

// Definisi varian style untuk alert menggunakan cva
const alertVariants = cva(
  // Style dasar: relative positioning, rounded corners, border, padding, styling untuk icon (svg)
  "relative w-full rounded-lg border px-4 py-3 text-sm [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:text-foreground [&>svg~*]:pl-7",
  {
    variants: {
      variant: {
        // Varian default: background default, teks foreground
        default: "bg-background text-foreground",
        // Varian destructive: border merah, teks merah, icon merah (biasanya untuk error)
        destructive:
          "border-destructive/50 text-destructive dark:border-destructive [&>svg]:text-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

// Komponen Alert utama
const Alert = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>
>(({ className, variant, ...props }, ref) => (
  <div
    ref={ref}
    role="alert"
    className={cn(alertVariants({ variant }), className)}
    {...props}
  />
))
Alert.displayName = "Alert"

// Komponen Judul Alert
const AlertTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h5
    ref={ref}
    className={cn("mb-1 font-medium leading-none tracking-tight", className)}
    {...props}
  >
    {props.children}
  </h5>
))
AlertTitle.displayName = "AlertTitle"

// Komponen Deskripsi Alert
const AlertDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-sm [&_p]:leading-relaxed", className)}
    {...props}
  />
))
AlertDescription.displayName = "AlertDescription"

// Ekspor komponen
export { Alert, AlertTitle, AlertDescription }
