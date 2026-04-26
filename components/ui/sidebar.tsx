import * as React from "react";

import { cn } from "@/lib/utils";

function Sidebar({
  className,
  ...props
}: React.ComponentProps<"aside">) {
  return (
    <aside
      data-slot="sidebar"
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-[2rem] border border-slate-200/70 bg-white/80 shadow-[0_26px_80px_rgba(2,6,23,0.18)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]",
        className,
      )}
      {...props}
    />
  );
}

function SidebarHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn("border-b border-slate-200/70 p-4 dark:border-white/10", className)}
      {...props}
    />
  );
}

function SidebarContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn("flex min-h-0 flex-1 flex-col", className)}
      {...props}
    />
  );
}

function SidebarFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      className={cn("border-t border-slate-200/70 p-4 dark:border-white/10", className)}
      {...props}
    />
  );
}

function SidebarGroup({
  className,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="sidebar-group"
      className={cn("space-y-3 p-4", className)}
      {...props}
    />
  );
}

function SidebarGroupLabel({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="sidebar-group-label"
      className={cn(
        "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400",
        className,
      )}
      {...props}
    />
  );
}

function SidebarGroupContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-content"
      className={cn("space-y-2", className)}
      {...props}
    />
  );
}

function SidebarItemButton({
  className,
  active = false,
  ...props
}: React.ComponentProps<"button"> & { active?: boolean }) {
  return (
    <button
      data-slot="sidebar-item-button"
      data-active={active}
      className={cn(
        "w-full rounded-[1.25rem] border px-3 py-3 text-left transition",
        active
          ? "border-cyan-300/28 bg-cyan-300/10 shadow-[0_18px_44px_rgba(34,211,238,0.08)]"
          : "border-slate-200/70 bg-slate-100/90 hover:border-slate-300/70 hover:bg-white dark:border-white/10 dark:bg-slate-950/28 dark:hover:bg-white/[0.06]",
        className,
      )}
      {...props}
    />
  );
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarItemButton,
};
