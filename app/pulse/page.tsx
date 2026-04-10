import type { Metadata } from "next";

import { PulsePage } from "@/features/pulse/components/pulse-page";

export const metadata: Metadata = {
  title: "Pulse | Tierloom",
  description:
    "The authenticated Tierloom product home for creator identity, proof, opportunities, and collaboration signals.",
};

export default function PulseRoute() {
  return <PulsePage />;
}
