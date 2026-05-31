import { notFound, redirect } from "next/navigation";

import { OnboardingGateway } from "@/features/auth/components/onboarding/onboarding-gateway";
import { isSystemRole } from "@/features/auth/utils";
import { GetSession } from "@/lib/session";


type OnboardingPageProps = {
  params: Promise<{
    role: string;
  }>;
};

export default async function OnboardingPage({
  params,
}: OnboardingPageProps) {
  const { role } = await params;
  const normalizedRole = role.toUpperCase();
  const session = await GetSession();
  
  if (session?.onboardingCompleted) {
    redirect('/discover');
  }

  if (!isSystemRole(normalizedRole)) {
    notFound();
  }

  return <OnboardingGateway role={normalizedRole} />;
}
