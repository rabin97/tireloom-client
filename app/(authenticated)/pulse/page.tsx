import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Pulse | Tierloom",
  description:
    "The authenticated Tierloom product home for creator identity, proof, opportunities, and collaboration signals.",
};

export default function PulseRoute() {
  redirect("/discover");
}
