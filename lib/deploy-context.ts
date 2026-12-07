// Netlify supplies CONTEXT at build time. Local and unknown contexts are private to crawlers.
export function isProductionDeploy(): boolean {
  return process.env.CONTEXT === "production";
}
