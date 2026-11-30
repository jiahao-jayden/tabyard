import * as React from "react"
import { cn } from "cn"
import { Tabs as TabsPrimitive } from "radix-ui"
import { wrapTextChildren } from "./button"

function Tabs({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root data-slot="tabs" className={cn("flex flex-col gap-6", className)} {...props} />
}

function TabsList({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn("inline-flex w-fit items-center rounded-full border bg-white/60 p-0.5", className)}
      {...props}
    />
  )
}

function TabsTrigger({ className, children, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      data-pill=""
      className={cn(
        "inline-flex items-center justify-center text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none [--bw:0px] [--icon-size:1rem] [--px:1rem] [--py:0.375rem] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 data-[state=active]:bg-secondary data-[state=active]:text-foreground [&_svg]:size-4",
        className
      )}
      {...props}
    >
      {wrapTextChildren(children)}
    </TabsPrimitive.Trigger>
  )
}

function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("space-y-6 outline-none data-[state=inactive]:hidden", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
