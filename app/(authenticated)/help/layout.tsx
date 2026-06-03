import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: {
    template: "%s | Help Center | Tierloom",
    default: "Help & Support | Tierloom",
  },
  description: "Browse help articles, discover platform guides, and connect with Tierloom support.",
};

export default function HelpLayout({ children }: { children: ReactNode }) {
  return children;
}
