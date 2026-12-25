/** Funciones puras de decisión para el registro de push. Sin dependencias de React Native ni Expo. */

export type PermissionState = 'granted' | 'denied' | 'undetermined';
export type PendingDecision = 'granted' | 'denied' | null;

export function decideEnableFlow(status: PermissionState): 'register' | 'request' | 'blocked' {
  switch (status) {
    case 'granted':
      return 'register';
    case 'undetermined':
      return 'request';
    default:
      return 'blocked';
  }
}

export function decidePushRegistration(input: {
  isAuthenticated: boolean;
  pushEnabled: boolean;
  permission: PermissionState;
  isSupportedDevice: boolean;
}): 'register' | 'skip' {
  const { isAuthenticated, pushEnabled, permission, isSupportedDevice } = input;
  return isAuthenticated && pushEnabled && isSupportedDevice && permission === 'granted'
    ? 'register'
    : 'skip';
}

export function decideInitialPrompt(input: {
  isAuthenticated: boolean;
  alreadyPrompted: boolean;
  isSupportedDevice: boolean;
  permission: PermissionState;
}): 'prompt' | 'record-granted' | 'skip' {
  const { isAuthenticated, alreadyPrompted, isSupportedDevice, permission } = input;
  if (!isAuthenticated || alreadyPrompted || !isSupportedDevice) return 'skip';
  if (permission === 'undetermined') return 'prompt';
  if (permission === 'granted') return 'record-granted';
  return 'skip';
}

export function decidePendingDecision(input: {
  isAuthenticated: boolean;
  pending: PendingDecision;
}): 'apply-granted' | 'apply-denied' | 'wait' {
  const { isAuthenticated, pending } = input;
  if (!isAuthenticated || pending === null) return 'wait';
  return pending === 'granted' ? 'apply-granted' : 'apply-denied';
}
