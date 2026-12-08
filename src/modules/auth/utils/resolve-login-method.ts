interface LoginContext {
  path?: string;
  params?: Record<string, string | undefined>;
}

const PATH_METHODS: Record<string, string> = {
  "/sign-in/email": "email",
  "/sign-up/email": "email",
  "/sign-in/username": "username",
  "/magic-link/verify": "magic-link",
  "/passkey/verify-authentication": "passkey",
  "/sign-in/social": "social",
  "/sign-in/oauth2": "oauth2",
};

export function resolveLoginMethod(ctx?: LoginContext | null) {
  const path = ctx?.path;

  if (!path) return "unknown";

  if (path.startsWith("/callback/") || path.startsWith("/oauth2/callback/")) {
    return ctx.params?.id ?? path.split("/").pop() ?? "oauth";
  }

  if (path.startsWith("/two-factor/")) return "two-factor";

  return PATH_METHODS[path] ?? "unknown";
}
