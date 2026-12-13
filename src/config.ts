const env = import.meta.env;

export const config = {
  keycloakUrl: (env.VITE_KEYCLOAK_URL as string | undefined) ?? "http://localhost:8080",
  realm: (env.VITE_KEYCLOAK_REALM as string | undefined) ?? "partyhub",
  clientId: (env.VITE_KEYCLOAK_CLIENT_ID as string | undefined) ?? "partyhub-web",
  /** Version of the privacy policy the user accepts; stored with every consent change. */
  policyVersion: "2026-12-01",
};

export const authority = `${config.keycloakUrl}/realms/${config.realm}`;
