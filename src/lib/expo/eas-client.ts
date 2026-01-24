import crypto from 'crypto';

/**
 * Expo Application Services (EAS) Client
 *
 * Handles all interactions with EAS Build and EAS Update APIs
 * Docs: https://docs.expo.dev/eas/
 */

// =============================================================================
// TYPES
// =============================================================================

export type Platform = 'ios' | 'android' | 'all';
export type BuildProfile = 'development' | 'preview' | 'production';
export type BuildStatus = 'new' | 'in-queue' | 'in-progress' | 'pending-cancel' | 'canceled' | 'finished' | 'errored';

export interface EASBuild {
  id: string;
  platform: 'ios' | 'android';
  status: BuildStatus;
  buildProfile: string;
  sdkVersion: string;
  runtimeVersion: string;
  appVersion: string;
  buildNumber: string;
  gitCommitHash?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  expirationDate?: string;
  // Artifacts
  artifacts?: {
    buildUrl?: string;      // Download URL for .ipa or .apk
    applicationArchiveUrl?: string;
  };
  // Error info
  error?: {
    message: string;
    errorCode: string;
  };
  // Logs
  logsUrl?: string;
}

export interface EASUpdate {
  id: string;
  group: string;
  runtimeVersion: string;
  platform: 'ios' | 'android';
  gitCommitHash?: string;
  message?: string;
  createdAt: string;
  // QR code data
  manifestPermalink: string;
}

export interface EASProject {
  id: string;
  slug: string;
  ownerAccount: {
    name: string;
  };
}

// =============================================================================
// CONFIGURATION
// =============================================================================

const EAS_API_BASE = 'https://api.expo.dev/v2';

const getHeaders = () => {
  const token = process.env.EXPO_ACCESS_TOKEN;
  if (!token) {
    throw new Error('EXPO_ACCESS_TOKEN is not configured');
  }
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

// =============================================================================
// API CLIENT
// =============================================================================

/**
 * Get EAS project by slug
 */
export async function getProject(
  ownerAccount: string,
  projectSlug: string
): Promise<EASProject | null> {
  const response = await fetch(
    `${EAS_API_BASE}/projects/@${ownerAccount}/${projectSlug}`,
    { headers: getHeaders() }
  );

  if (!response.ok) {
    if (response.status === 404) return null;
    throw new Error(`Failed to get project: ${response.statusText}`);
  }

  const data = await response.json();
  return data.data;
}

/**
 * Trigger a new EAS Build
 *
 * Note: This uses the EAS Build API. In practice, you may want to
 * trigger builds via GitHub Actions or the EAS CLI for more control.
 */
export async function triggerBuild(params: {
  projectId: string;
  platform: 'ios' | 'android';
  profile: BuildProfile;
  message?: string;
}): Promise<{ buildId: string }> {
  const { projectId, platform, profile, message } = params;

  // EAS Build is typically triggered via CLI, but we can use the webhook approach
  // or the GraphQL API for programmatic access

  const response = await fetch(`${EAS_API_BASE}/eas-build`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      projectId,
      platform,
      profile,
      message: message || 'Build triggered from App Factory',
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Failed to trigger build: ${error.message || response.statusText}`);
  }

  const data = await response.json();
  return { buildId: data.data.id };
}

/**
 * Get build status and details
 */
export async function getBuild(buildId: string): Promise<EASBuild> {
  const response = await fetch(
    `${EAS_API_BASE}/eas-build/${buildId}`,
    { headers: getHeaders() }
  );

  if (!response.ok) {
    throw new Error(`Failed to get build: ${response.statusText}`);
  }

  const data = await response.json();
  return data.data;
}

/**
 * List builds for a project
 */
export async function listBuilds(params: {
  projectId: string;
  platform?: Platform;
  status?: BuildStatus;
  limit?: number;
}): Promise<EASBuild[]> {
  const { projectId, platform, status, limit = 10 } = params;

  const queryParams = new URLSearchParams({
    projectId,
    limit: limit.toString(),
  });

  if (platform && platform !== 'all') {
    queryParams.set('platform', platform);
  }
  if (status) {
    queryParams.set('status', status);
  }

  const response = await fetch(
    `${EAS_API_BASE}/eas-build?${queryParams}`,
    { headers: getHeaders() }
  );

  if (!response.ok) {
    throw new Error(`Failed to list builds: ${response.statusText}`);
  }

  const data = await response.json();
  return data.data;
}

/**
 * Publish an EAS Update (OTA update for instant preview)
 *
 * This creates a new update that can be loaded via QR code
 */
export async function publishUpdate(params: {
  projectId: string;
  branch: string;
  message?: string;
  runtimeVersion: string;
}): Promise<EASUpdate[]> {
  const { projectId, branch, message, runtimeVersion } = params;

  const response = await fetch(`${EAS_API_BASE}/eas-update`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      projectId,
      branch,
      message: message || 'Update from App Factory',
      runtimeVersion,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Failed to publish update: ${error.message || response.statusText}`);
  }

  const data = await response.json();
  return data.data; // Returns array with iOS and Android updates
}

/**
 * Get update group details
 */
export async function getUpdateGroup(groupId: string): Promise<EASUpdate[]> {
  const response = await fetch(
    `${EAS_API_BASE}/eas-update/group/${groupId}`,
    { headers: getHeaders() }
  );

  if (!response.ok) {
    throw new Error(`Failed to get update group: ${response.statusText}`);
  }

  const data = await response.json();
  return data.data;
}

/**
 * Generate QR code URL for an update
 *
 * The QR code links to exp://u.expo.dev/update/{updateId}
 */
export function generateUpdateQRCodeUrl(update: EASUpdate): string {
  // Use a QR code generation service
  const updateUrl = update.manifestPermalink;
  const encodedUrl = encodeURIComponent(updateUrl);

  // Using QR Server API (free, no auth required)
  return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodedUrl}`;
}

/**
 * Generate Expo Go deep link for testing
 */
export function generateExpoGoLink(update: EASUpdate): string {
  return update.manifestPermalink;
}

// =============================================================================
// WEBHOOK VERIFICATION
// =============================================================================

/**
 * Verify EAS webhook signature
 */
export function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}