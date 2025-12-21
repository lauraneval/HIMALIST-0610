// Mengimpor React
import * as React from "react"

// Mengimpor utility cn
import { cn } from "@/lib/utils"

// Komponen Textarea
const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        // Styling textarea: flex, min-height, width, rounded, border, bg, padding, typography, shadow, focus states, disabled states
        "flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Textarea.displayName = "Textarea"

// Ekspor komponen
export { Textarea }
