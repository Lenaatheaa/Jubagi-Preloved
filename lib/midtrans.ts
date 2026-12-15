export interface MidtransConfig {
  serverKey: string;
  clientKey: string;
  isProduction: boolean;
  apiBaseUrl: string;
  snapJsUrl: string;
}

export function getMidtransConfig(): MidtransConfig {
  const serverKey = (process.env.MIDTRANS_SERVER_KEY || '').trim();
  const clientKey = (process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || '').trim();
  const envFlag = process.env.MIDTRANS_IS_PRODUCTION;

  // Sandbox server keys prefixed with SB- must always stay on Sandbox.
  const isProduction = serverKey.startsWith('SB-')
    ? false
    : envFlag === 'true'
      ? true
      : envFlag === 'false'
        ? false
        : process.env.NODE_ENV === 'production';

  const apiBaseUrl = isProduction
    ? 'https://api.midtrans.com'
    : 'https://api.sandbox.midtrans.com';

  const snapJsUrl = isProduction
    ? 'https://app.midtrans.com/snap/snap.js'
    : 'https://app.sandbox.midtrans.com/snap/snap.js';

  return {
    serverKey,
    clientKey,
    isProduction,
    apiBaseUrl,
    snapJsUrl,
  };
}

export function resolveRequestOrigin(request: Request): string {
  const origin = request.headers.get('origin');
  if (origin) return origin;

  const forwardedHost = request.headers.get('x-forwarded-host') || request.headers.get('host');
  const forwardedProto = request.headers.get('x-forwarded-proto') || 'https';
  if (forwardedHost) {
    const proto = forwardedHost.startsWith('localhost') || forwardedHost.startsWith('127.0.0.1')
      ? 'http'
      : forwardedProto;
    return `${proto}://${forwardedHost}`;
  }

  return process.env.NEXTAUTH_URL || 'http://localhost:3000';
}
