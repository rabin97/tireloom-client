import { notFound } from "next/navigation";

import { OnboardingGateway } from "@/features/auth/components/onboarding/onboarding-gateway";
import { isSystemRole } from "@/features/auth/utils";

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

  if (!isSystemRole(normalizedRole)) {
    notFound();
  }

  return <OnboardingGateway role={normalizedRole} />;
}
