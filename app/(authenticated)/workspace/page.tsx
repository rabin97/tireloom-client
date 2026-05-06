import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { fetchCurrentUser } from "@/features/auth/api";
import type { CurrentUser } from "@/features/auth/types";
import { getProductHomeHref, getWorkspaceHref } from "@/features/auth/utils";
import { GetSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Workspace | Tierloom",
  description:
    "Entry route that resolves the correct brand or agency workspace for the active Tierloom session.",
};

export default async function WorkspaceEntryRoute() {
  const session = await GetSession();

  if (!session) {
    redirect("/login");
  }

  const { user, accessToken } = session;

  if (user.systemRole === "CREATOR") {
    redirect(getProductHomeHref());
  }

  let resolvedUser: CurrentUser = user as CurrentUser;
  try {
    resolvedUser = await fetchCurrentUser(accessToken);
  } catch {
    // fall through — slug derived from session user fields
  }

  redirect(getWorkspaceHref(resolvedUser));
}
