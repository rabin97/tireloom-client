import type { Metadata } from "next";
import { redirect } from "next/navigation";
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

  const { user } = session;

  if (user.systemRole === "CREATOR") {
    redirect(getProductHomeHref());
  }


  redirect(getWorkspaceHref(session.user));
}
