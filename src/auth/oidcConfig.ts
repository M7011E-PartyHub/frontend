import { UserManager, WebStorageStateStore } from "oidc-client-ts";

// Dynamically use the current origin so redirects work on both localhost:5173 and K3s
const origin = window.location.origin;

/**
 * Shared Keycloak OIDC UserManager configured for Authorization Code + PKCE.
 * Authority and client ID are injected at build/dev time via Vite env vars
 * (`.env.local` for local Docker Compose, `.env.production` for K3s).
 */
export const userManager = new UserManager({
  authority: import.meta.env.VITE_KEYCLOAK_AUTHORITY,
  client_id: import.meta.env.VITE_KEYCLOAK_CLIENT_ID,
  redirect_uri: `${origin}/callback`,
  post_logout_redirect_uri: `${origin}/`,
  response_type: "code",
  scope: "openid profile email",
  // Store tokens in sessionStorage so they are cleared when the browser tab closes
  userStore: new WebStorageStateStore({ store: window.sessionStorage }),
});