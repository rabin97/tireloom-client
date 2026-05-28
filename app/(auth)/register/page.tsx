import { RegisterPageClient } from "./register-page-client";
import { GetSession } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function RegisterPage() {
  const session = await GetSession();
  if (session) redirect("/discover");

  return <RegisterPageClient />;
}
