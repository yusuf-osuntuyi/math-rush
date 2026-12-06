import { describe, it, expect, vi } from 'vitest';
// @ts-expect-error ESM server module without separate .d.ts
import { verifyGoogleIdToken, createSessionToken } from './index.mjs';

describe('Google Identity Services backend verification', () => {
  it('verifies a valid Google ID token and extracts user profile', async () => {
    const mockClient = {
      verifyIdToken: vi.fn().mockResolvedValue({
        getPayload: () => ({
          sub: '1234567890',
          email: 'Yusuf.Student@gmail.com',
          email_verified: true,
          name: 'Yusuf Osuntuyi',
          picture: 'https://example.com/avatar.png',
        }),
      }),
    };

    const user = await verifyGoogleIdToken('fake-jwt-token', 'test-client-id', mockClient);
    expect(mockClient.verifyIdToken).toHaveBeenCalledWith({
      idToken: 'fake-jwt-token',
      audience: 'test-client-id',
    });
    expect(user).toEqual({
      sub: '1234567890',
      email: 'yusuf.student@gmail.com',
      name: 'Yusuf Osuntuyi',
      avatar: 'https://example.com/avatar.png',
    });

    const sessionToken = createSessionToken(user, 'test-secret');
    expect(sessionToken.split('.')).toHaveLength(3);
  });

  it('rejects missing client ID, missing credential, or unverified email', async () => {
    await expect(verifyGoogleIdToken('jwt', '')).rejects.toThrow(/GOOGLE_CLIENT_ID/);
    await expect(verifyGoogleIdToken('', 'client-id')).rejects.toThrow(/Missing Google ID token/);

    const unverifiedClient = {
      verifyIdToken: vi.fn().mockResolvedValue({
        getPayload: () => ({
          sub: '123',
          email: 'test@gmail.com',
          email_verified: false,
        }),
      }),
    };
    await expect(verifyGoogleIdToken('jwt', 'client-id', unverifiedClient)).rejects.toThrow(
      /not verified/
    );
  });

  it('propagates Google verification errors for expired or invalid tokens', async () => {
    const expiredClient = {
      verifyIdToken: vi.fn().mockRejectedValue(new Error('Token used too late')),
    };
    await expect(verifyGoogleIdToken('expired-jwt', 'client-id', expiredClient)).rejects.toThrow(
      /Token used too late/
    );
  });
});
