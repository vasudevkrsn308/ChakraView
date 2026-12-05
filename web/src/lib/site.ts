/** The public address of the site (APP_BASE_URL), used for the sitemap, robots and share metadata. */
export function siteUrl(): string {
  return (process.env.APP_BASE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}
