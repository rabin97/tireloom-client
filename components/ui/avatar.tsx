"use client"

import * as React from "react"
import { Avatar as AvatarPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { Logo } from "@/components/logo"
import { useGetCurrentUserQuery } from "@/redux/features/auth/authApi"
import { isUserPremium } from "@/features/auth/utils"

function PremiumLogoMark() {
  return (
    <span
      aria-label="Premium member"
      title="Premium member"
      className={cn(
        "absolute -right-1 -bottom-1 z-10 inline-flex items-center justify-center rounded-full border border-amber-200/80 bg-white shadow-[0_2px_8px_rgba(146,92,19,0.32)] ring-2 ring-background dark:bg-slate-950 select-none",
        "size-5 group-data-[size=sm]/avatar:size-3.5 group-data-[size=default]/avatar:size-4.5 group-data-[size=lg]/avatar:size-5"
      )}
    >
      <Logo className="size-3 group-data-[size=sm]/avatar:size-2 group-data-[size=default]/avatar:size-2.5 group-data-[size=lg]/avatar:size-3 drop-shadow-[0_1px_2px_rgba(146,92,19,0.45)] [&_path]:fill-amber-500" />
    </span>
  )
}

/**
 * Avatar component with automatic premium detection.
 *
 * - If `isPremium` is not passed (undefined), the component auto-detects
 *   whether the currently logged-in user is premium and shows the ring/badge.
 * - If `isPremium` is explicitly passed (true/false), that value is used directly.
 *   This is useful for showing other users' premium status (e.g., in a feed).
 * - `showPremiumMark` controls whether the logo badge appears (default true).
 *   Pass `showPremiumMark={false}` to show only the ring without the badge.
 */
function Avatar({
  className,
  size = "default",
  isPremium,
  showPremiumMark = true,
  children,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> & {
  size?: "default" | "sm" | "lg"
  isPremium?: boolean
  showPremiumMark?: boolean
}) {
  const { data: currentUser } = useGetCurrentUserQuery(undefined, {
    skip: isPremium !== undefined,
  })
  // If isPremium is explicitly provided, trust it. Otherwise auto-detect from the current user.
  const premium = isPremium ?? isUserPremium(currentUser)

  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={cn(
        "group/avatar relative flex size-8 shrink-0 rounded-full select-none after:absolute after:inset-0 after:rounded-full after:border after:border-border after:mix-blend-darken data-[size=lg]:size-10 data-[size=sm]:size-6 dark:after:mix-blend-lighten",
        premium &&
          "border-transparent bg-[conic-gradient(from_210deg,#8f5b12,#f7d67a,#fff4bd,#d39a2d,#8f5b12)] p-[2px] shadow-[0_0_0_1px_rgba(217,160,54,0.35),0_8px_22px_rgba(217,160,54,0.18)] after:border-amber-200/70 dark:after:border-amber-200/60",
        className
      )}
      {...props}
    >
      {children}
      {premium && showPremiumMark && <PremiumLogoMark />}
    </AvatarPrimitive.Root>
  )
}

function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn(
        "aspect-square size-full rounded-full object-cover",
        className
      )}
      {...props}
    />
  )
}

function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-full bg-muted text-sm text-muted-foreground group-data-[size=sm]/avatar:text-xs",
        className
      )}
      {...props}
    />
  )
}

function AvatarBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        "absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground bg-blend-color ring-2 ring-background select-none",
        "group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden",
        "group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:[&>svg]:size-2",
        "group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2",
        className
      )}
      {...props}
    />
  )
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background",
        className
      )}
      {...props}
    />
  )
}

function AvatarGroupCount({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm text-muted-foreground ring-2 ring-background group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=sm]/avatar-group:size-6 [&>svg]:size-4 group-has-data-[size=lg]/avatar-group:[&>svg]:size-5 group-has-data-[size=sm]/avatar-group:[&>svg]:size-3",
        className
      )}
      {...props}
    />
  )
}

export {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarBadge,
}
