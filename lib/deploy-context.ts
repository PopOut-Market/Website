// The local Lighthouse server audits production crawl rules without using live data.
// An explicit deployment context always takes precedence over the CI simulation.
export function shouldAllowIndexing(): boolean {
  return (
    process.env.CONTEXT === "production" ||
    (process.env.CONTEXT === undefined &&
      process.env.NETLIFY === undefined &&
      process.env.GITHUB_ACTIONS === "true" &&
      process.env.LIGHTHOUSE_CRAWL_POLICY === "production")
  );
}
