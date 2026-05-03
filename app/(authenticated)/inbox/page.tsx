import type { Metadata } from "next";
import { redirect } from "next/navigation";

import type { AuthSession } from "@/features/auth/types";
import { InboxPage } from "@/features/inbox/components/inbox-page";
import { GetSession } from "@/lib/session";

const expiredSessionLoginHref = "/login?session=expired";

type InboxRouteProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata: Metadata = {
  title: "Inbox | Tierloom",
  description:
    "Tierloom's direct one-to-one messaging room for creators, brands, and agencies, tied to trust, relationship context, and active deal motion.",
};

function firstSearchParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function InboxRoute({ searchParams }: InboxRouteProps) {
  const params = searchParams ? await searchParams : {};
  const initialRecipientHandle = firstSearchParam(
    params.to ?? params.user ?? params.username ?? params.handle,
  );
  const initialRecipientId = firstSearchParam(
    params.recipientId ?? params.recipient ?? params.id,
  );
  const session = await GetSession();

  if (!session?.accessToken || !session.refreshToken) {
    redirect(expiredSessionLoginHref);
  }

  const authSession: AuthSession = {
    user: session.user,
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
  };

  return (
    <InboxPage
      session={authSession}
      initialRecipientHandle={initialRecipientHandle}
      initialRecipientId={initialRecipientId}
    />
  );
}
