import { ProfileStatePage } from "@/features/profile-unified/components";

export default function NotFound() {
  return (
    <ProfileStatePage
      title="Profile not found."
      description="This username does not match an active creator, brand, or agency profile."
      actionHref="/discover"
      actionLabel="Back to Discover"
    />
  );
}
