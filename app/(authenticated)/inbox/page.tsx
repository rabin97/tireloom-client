import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ApiError, fetchCurrentUser } from "@/features/auth/api";
import type { AuthSession } from "@/features/auth/types";
import {
  InboxPage,
  type InboxInitialState,
} from "@/features/inbox/components/inbox-page";
import {
  listConversations,
  listMessageableUsers,
} from "@/features/inbox/api";
import { GetSession, refreshSessionSafe } from "@/lib/session";

const expiredSessionLoginHref = "/login?session=expired";

export const metadata: Metadata = {
  title: "Inbox | Tierloom",
  description:
    "Tierloom's direct one-to-one messaging room for creators, brands, and agencies, tied to trust, relationship context, and active deal motion.",
};

export default async function InboxRoute() {
  let session = await GetSession();

  if (!session?.accessToken || !session.refreshToken) {
    redirect(expiredSessionLoginHref);
  }

  let user;

  try {
    user = await fetchCurrentUser(session.accessToken);
  } catch (error) {
    if (!(error instanceof ApiError) || error.statusCode !== 401) {
      throw error;
    }

    session = await refreshSessionSafe();

    if (!session?.accessToken || !session.refreshToken) {
      redirect(expiredSessionLoginHref);
    }

    try {
      user = await fetchCurrentUser(session.accessToken);
    } catch (retryError) {
      if (retryError instanceof ApiError && retryError.statusCode === 401) {
        redirect(expiredSessionLoginHref);
      }

      throw retryError;
    }
  }

  const authSession: AuthSession = {
    ...session,
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
  };

  let initialState: InboxInitialState;

  try {
    const [conversations, people] = await Promise.all([
      listConversations(authSession.accessToken),
      listMessageableUsers(authSession.accessToken),
    ]);

    initialState = {
      status: "ready",
      session: authSession,
      user,
      conversations,
      people,
    };
  } catch (error) {
    let message =
      "We couldn't open the inbox right now. Please try again in a moment.";
    if (error instanceof ApiError) message = error.message;
    else if (error instanceof Error) message = error.message;

    initialState = { status: "error", message };
  }

  return <InboxPage initialState={initialState} />;
}
