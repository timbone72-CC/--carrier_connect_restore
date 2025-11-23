import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client with authentication required
export const base44 = createClient({
  appId: "690ec3ebc0a5786d79fa45fb", 
  requiresAuth: true // Ensure authentication is required for all operations
});
