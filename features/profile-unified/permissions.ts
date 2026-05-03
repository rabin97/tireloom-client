import type { AuthUser } from "@/features/auth/types";
import type {
  ProfileApiResponse,
  ProfilePermissionContext,
} from "@/features/profile-unified/types";

export function resolveProfilePermissions(
  loggedInUser: Pick<AuthUser, "id">,
  viewedProfile: ProfileApiResponse,
): ProfilePermissionContext {
  const isSameAccount = loggedInUser.id === viewedProfile.user.id;
  const isOwnProfile = isSameAccount && viewedProfile.viewerContext.isOwnProfile;

  return {
    isOwnProfile,
    canEditProfile: isOwnProfile,
    canManageSections: isOwnProfile,
    canCustomizeProfile: isOwnProfile,
    canViewPrivateSections: isOwnProfile,
    canViewOwnerAnalytics: isOwnProfile,
    canFollow: !isOwnProfile,
    canMessage: !isOwnProfile,
    canSave: !isOwnProfile,
  };
}
