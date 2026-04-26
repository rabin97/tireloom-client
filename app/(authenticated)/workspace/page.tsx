import type { Metadata } from "next";

import { WorkspaceEntryPage } from "@/features/workspace/components/workspace-entry-page";

export const metadata: Metadata = {
  title: "Workspace | Tierloom",
  description:
    "Entry route that resolves the correct brand or agency workspace for the active Tierloom session.",
};

export default function WorkspaceEntryRoute() {
  return <WorkspaceEntryPage />;
}
