import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { resolveCurrentUserSession } from "@/features/auth/client-session";

export const metadata: Metadata = {
  title: "Profile | Tierloom",
  description: "Identity, proof, and readiness for Tierloom creators, brands, and agencies.",
};

type ProfileNewRouteProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function appendSearchParams(href: string, searchParams: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(searchParams)) {
    if (Array.isArray(value)) {
      for (const item of value) {
        params.append(key, item);
      }
      continue;
    }

    if (typeof value === "string") {
      params.set(key, value);
    }
  }

  const query = params.toString();
  return query ? `${href}?${query}` : href;
}

export default async function ProfileNewRoute({ searchParams }: ProfileNewRouteProps) {
  const current = await resolveCurrentUserSession();

  if (!current) {
    redirect("/login");
  }

  const href = `/profile-new/${encodeURIComponent(current.user.username)}`;
  redirect(appendSearchParams(href, searchParams ? await searchParams : {}));
}
