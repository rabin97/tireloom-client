import type { Metadata } from "next";
import { WalletPageComponent } from "@/features/offers/components/wallet-page";

export const metadata: Metadata = {
  title: "Wallet | Tierloom",
  description: "Your balance, escrow holds, and transaction history.",
};

export default function WalletRoute() {
  return <WalletPageComponent />;
}
