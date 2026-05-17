// Re-export canonical auth types so the rest of the redux layer imports from here
export type {
  SystemRole,
  AuthUser,
  AuthSession,
  CurrentUser,
  CreatorProfile,
  BrandProfile,
  AgencyProfile,
  WorkspaceSummary,
  RegisterResult,
  RegistrationMagicLinkVerificationResult,
  CreatorOnboardingResult,
  OrganizationOnboardingResult,
} from '@/features/auth/types';

// RTK request shapes
export type SignInRequest = {
  email: string;
  password: string;
};

export type RegisterRequest = {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
  systemRole: string;
  acceptTermsAndConditions: boolean;
};

export type VerifyRegistrationMagicLinkRequest = {
  token: string;
};
