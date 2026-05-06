import type { Metadata } from "next";
import { WalletPageComponent } from "@/features/offers/components/wallet-page";
import { GetSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Wallet | Tierloom",
  description: "Your balance, escrow holds, and transaction history.",
};

export default async function WalletRoute() {
  const session = await GetSession();

  return <WalletPageComponent myId={session?.user.id} />;
}
