// Backend API URL - Uses environment variable for production, falls back to preview for development
// EXPO_PUBLIC_API_URL is automatically set by Abacus for production deployments
// The preview URL is only used for local development when env var is not set

const getApiBaseUrl = (): string => {
  // Check for environment variable first (set automatically in production)
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  
  if (envUrl) {
    // Remove trailing slash if present
    const cleanUrl = envUrl.replace(/\/$/, '');
    console.log('[API] Using production URL from EXPO_PUBLIC_API_URL:', cleanUrl);
    return cleanUrl;
  }
  
  // Fallback to preview URL for local development
  const previewUrl = 'https://1738d1babb.na103.preview.abacusai.app';
  console.log('[API] Using preview URL (EXPO_PUBLIC_API_URL not set):', previewUrl);
  return previewUrl;
};

export const API_BASE_URL = getApiBaseUrl();
