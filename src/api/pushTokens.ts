import client from './client';

export type PushPlatform = 'android' | 'ios';

export interface RegisterPushTokenPayload {
  token: string;
  platform: PushPlatform;
}

export async function registerPushToken({
  token,
  platform,
}: RegisterPushTokenPayload): Promise<void> {
  await client.put('/notifications/push-tokens', { token, platform });
}

export async function unregisterPushToken(token: string): Promise<void> {
  await client.delete('/notifications/push-tokens', { data: { token } });
}
