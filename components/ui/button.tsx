// Mengimpor React
import * as React from "react"
// Mengimpor Slot dari Radix UI untuk polymorphism (asChild prop)
import { Slot } from "@radix-ui/react-slot"
// Mengimpor cva dan VariantProps untuk varian style
import { cva, type VariantProps } from "class-variance-authority"

// Mengimpor utility cn
import { cn } from "@/lib/utils"

// Definisi varian tombol menggunakan cva
const buttonVariants = cva(
  // Base style: flexbox, rounded, font medium, transition, focus states, disabled states
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // Varian default: primary background
        default:
          "bg-primary text-primary-foreground shadow hover:bg-primary/90",
        // Varian destructive: background merah
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        // Varian outline: border dan background transparan
        outline:
          "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
        // Varian secondary: background secondary
        secondary:
          "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
        // Varian ghost: transparan, hover effect saja
        ghost: "hover:bg-accent hover:text-accent-foreground",
        // Varian link: teks underline saat hover
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        // Ukuran default
        default: "h-9 px-4 py-2",
        // Ukuran kecil (sm)
        sm: "h-8 rounded-md px-3 text-xs",
        // Ukuran besar (lg)
        lg: "h-10 rounded-md px-8",
        // Ukuran icon (persegi)
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

// Interface props Button yang meng-extend HTML button dan varian props
export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  // Prop asChild untuk merender elemen lain (misal Link) sebagai pengganti button
  asChild?: boolean
}

// Komponen Button
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    // Menentukan komponen yang akan dirender: Slot (jika asChild true) atau button
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        // Menggabungkan classNames varian dan custom
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

// Ekspor komponen dan varian
export { Button, buttonVariants }
