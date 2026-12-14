const env = import.meta.env;

export const config = {
  /** Full OIDC issuer URL, e.g. https://group-16-m7011e-ltu.se/auth/realms/partyhub */
  authority:
    (env.VITE_KEYCLOAK_AUTHORITY as string | undefined) ?? "http://localhost:8080/realms/partyhub",
  clientId: (env.VITE_KEYCLOAK_CLIENT_ID as string | undefined) ?? "partyhub-web",
  /** Version of the privacy policy the user accepts; stored with every consent change. */
  policyVersion: "2026-12-01",
};

export const authority = config.authority;
