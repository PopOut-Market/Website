// Keep existing staging installations writable. Production requires an explicit opt-in.
export function matchesTrustProject(environment?: string, url?: string, override?: string) {
  if (!url || (override !== undefined && override !== url)) return false;
  return (
    ((environment ?? "staging") === "staging" &&
      url === "https://yywerlbmbhckfvfoyfif.supabase.co") ||
    (environment === "production" && url === "https://qyqshyezyxjkyjaiksim.supabase.co")
  );
}
