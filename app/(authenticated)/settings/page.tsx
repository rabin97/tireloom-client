import { SettingsShell } from "@/features/settings/components/settings-shell";
import { GetSession } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function SettingsPage() {
  const session = await GetSession();

  if (!session?.user) {
    redirect("/login?session=expired");
  }

  return <SettingsShell email={session.user.email} />;
}
