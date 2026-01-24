/**
 * QR Code generation utilities for Expo previews
 */

export interface QRCodeOptions {
  size?: number;
  format?: 'png' | 'svg';
  margin?: number;
  color?: string;
  bgColor?: string;
}

/**
 * Generate QR code URL using external service
 */
export function generateQRCodeUrl(
  data: string,
  options: QRCodeOptions = {}
): string {
  const {
    size = 300,
    format = 'png',
    margin = 1,
    color = '000000',
    bgColor = 'ffffff',
  } = options;

  const encodedData = encodeURIComponent(data);

  // Using QR Server API (free, reliable)
  return `https://api.qrserver.com/v1/create-qr-code/?` +
    `size=${size}x${size}&` +
    `data=${encodedData}&` +
    `margin=${margin}&` +
    `color=${color}&` +
    `bgcolor=${bgColor}&` +
    `format=${format}`;
}

/**
 * Generate QR code as base64 data URL (for embedding)
 */
export async function generateQRCodeDataUrl(
  data: string,
  options: QRCodeOptions = {}
): Promise<string> {
  const url = generateQRCodeUrl(data, { ...options, format: 'png' });

  const response = await fetch(url);
  const buffer = await response.arrayBuffer();
  const base64 = Buffer.from(buffer).toString('base64');

  return `data:image/png;base64,${base64}`;
}

/**
 * Generate Expo Go deep link
 */
export function generateExpoDeepLink(updateUrl: string): string {
  // Format: exp://u.expo.dev/update/{updateId}
  return updateUrl;
}

/**
 * Generate instructions for viewing preview
 */
export function generatePreviewInstructions(platform: 'ios' | 'android'): string {
  if (platform === 'ios') {
    return `
1. Download "Expo Go" from the App Store
2. Open the Camera app
3. Point at the QR code
4. Tap the notification to open in Expo Go
    `.trim();
  }

  return `
1. Download "Expo Go" from Google Play
2. Open Expo Go app
3. Tap "Scan QR Code"
4. Point at the QR code
  `.trim();
}