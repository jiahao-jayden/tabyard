import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "gap-1.5 rounded-full px-[var(--px)] py-[var(--py)] text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "[--icon-size:1rem] [--px:0.75rem] [--py:0.3125rem]",
        xs: "text-xs [--icon-size:0.75rem] [--px:0.5rem] [--py:0.1875rem] [&_svg:not([class*='size-'])]:size-3",
        sm: "text-[0.8rem] leading-[1.125rem] [--icon-size:0.875rem] [--px:0.625rem] [--py:0.25rem] [&_svg:not([class*='size-'])]:size-3.5",
        lg: "[--icon-size:1rem] [--px:0.875rem] [--py:0.4375rem]",
        icon: "size-8 rounded-full",
        "icon-xs":
          "size-6 rounded-full in-data-[slot=button-group]:rounded-full [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-full in-data-[slot=button-group]:rounded-full",
        "icon-lg": "size-9 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function wrapTextChildren(children: React.ReactNode): React.ReactNode {
  const nodes = React.Children.toArray(children)
  if (nodes.length === 0) return children

  const result: React.ReactNode[] = []
  let buffer: (string | number)[] = []

  const flush = () => {
    if (buffer.length === 0) return
    if (buffer.every((item) => typeof item === "string" && item.trim() === "")) {
      buffer = []
      return
    }
    result.push(
      <span key={`label-${result.length}`} data-slot="button-label">
        {buffer}
      </span>
    )
    buffer = []
  }

  for (const node of nodes) {
    if (typeof node === "string" || typeof node === "number") {
      buffer.push(node)
    } else {
      flush()
      result.push(node)
    }
  }
  flush()

  return result
}

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"
  const isIconSize =
    size === "icon" ||
    size === "icon-xs" ||
    size === "icon-sm" ||
    size === "icon-lg"
  const isPill = !isIconSize && variant !== "link"

  let content = children
  if (isPill) {
    if (asChild && React.isValidElement<{ children?: React.ReactNode }>(children)) {
      content = React.cloneElement(
        children,
        undefined,
        wrapTextChildren(children.props.children)
      )
    } else if (!asChild) {
      content = wrapTextChildren(children)
    }
  }

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-pill={isPill ? "" : undefined}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {content}
    </Comp>
  )
}

export { Button, buttonVariants, wrapTextChildren }
