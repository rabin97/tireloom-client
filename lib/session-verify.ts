import { jwtVerify } from 'jose';
import type { AuthUser } from '@/features/auth/types';

export type SessionPayload = {
  user: AuthUser;
  accessToken?: string;
  refreshToken?: string;
  onboardingCompleted: boolean;
};

export type VerifyResult =
  | { status: 'valid'; payload: SessionPayload }
  | { status: 'expired' }
  | { status: 'invalid' };

let _publicKey: CryptoKey | null = null;

async function getPublicKey(): Promise<CryptoKey | null> {
  if (_publicKey) return _publicKey;
  const ecPublicKey = process.env.SESSION_PUBLIC_KEY;
  if (!ecPublicKey) return null;
  try {
    _publicKey = await crypto.subtle.importKey(
      'spki',
      Buffer.from(ecPublicKey, 'base64'),
      { name: 'ECDSA', namedCurve: 'P-256' },
      true,
      ['verify']
    );
    return _publicKey;
  } catch {
    return null;
  }
}

export async function verifySessionToken(token: string): Promise<VerifyResult> {
  const publicKey = await getPublicKey();
  if (!publicKey) return { status: 'invalid' };

  try {
    const { payload } = await jwtVerify(token, publicKey, {
      algorithms: ['ES256'],
    });
    return { status: 'valid', payload: payload as SessionPayload };
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code?: string }).code === 'ERR_JWT_EXPIRED'
    ) {
      return { status: 'expired' };
    }
    return { status: 'invalid' };
  }
}
