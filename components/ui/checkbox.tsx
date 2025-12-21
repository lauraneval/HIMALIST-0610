// Menandakan komponen ini dijalankan di sisi klien
"use client"

// Mengimpor React
import * as React from "react"
// Mengimpor primitif checkbox dari Radix UI
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
// Mengimpor ikon Check
import { Check } from "lucide-react"

// Mengimpor utility cn
import { cn } from "@/lib/utils"

// Komponen Checkbox
const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      // Styling: ukuran, border, shadow, focus ring, disabled state, checked state
      "grid place-content-center peer h-4 w-4 shrink-0 rounded-sm border border-primary shadow focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground",
      className
    )}
    {...props}
  >
    {/* Indikator centang */}
    <CheckboxPrimitive.Indicator
      className={cn("grid place-content-center text-current")}
    >
      <Check className="h-4 w-4" />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
))
Checkbox.displayName = CheckboxPrimitive.Root.displayName

// Ekspor komponen
export { Checkbox }
