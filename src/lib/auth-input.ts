export function parseCredentials(input: unknown) {
  if (!input || typeof input !== "object") return null;
  const value = input as Record<string, unknown>;
  const username = typeof value.username === "string" ? value.username.trim().toLowerCase() : "";
  const password = typeof value.password === "string" ? value.password : "";
  const displayName = typeof value.displayName === "string" ? value.displayName.trim().slice(0, 32) : "";
  if (!/^[a-z0-9_]{3,20}$/.test(username) || password.length < 8 || password.length > 72) return null;
  return { username, password, displayName: displayName || username };
}

export function internalAuthEmail(username: string) {
  return `${username}@accounts.nogeonolife.invalid`;
}

