# Website branches

| Branch    | Workflow                                                            |
| --------- | ------------------------------------------------------------------- |
| `main`    | Live site. Update it at release.                                    |
| `develop` | Next release. Netlify builds it as a branch deploy against staging. |
| Feature   | Branch from `develop` and merge back into `develop`.                |
| Hotfix    | Branch from `main`. Merge the fix into both `main` and `develop`.   |

Keep `main` as Netlify’s production branch and select only `develop` for branch deploys. Netlify supplies `CONTEXT`. Only the production context uses the live crawl rules.

## Lighthouse on release pull requests

Lighthouse checks the production crawl policy on localhost. The GitHub Actions job sets
`LIGHTHOUSE_CRAWL_POLICY=production` for the build and local server. Leave `CONTEXT` unset
there so the build needs no production shop data or credentials. Netlify deployments
always follow their own context. Previews and branch builds must keep both
`X-Robots-Tag: noindex, nofollow` and the robots.txt block. Run
`node --test scripts/deploy-indexing.test.mjs` to check both sides.

## Environment for develop

Use branch-specific values on Netlify. Give the Supabase credentials both Builds and Functions scope. Keep the server key in a server-only variable.

| Purpose                                                      | Variable names                                                                            |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| Staging Supabase endpoint and public key                     | `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`                               |
| Equivalent public pair, if configured                        | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`                               |
| Staging Supabase server key for admin and the shop directory | `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SECRET_KEY`                                      |
| Branch website origin                                        | `NEXT_PUBLIC_SITE_URL`                                                                    |
| Mapbox web token authorized for the branch hostname          | `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN`                                                         |
| Optional Stripe test-dashboard links                         | `STRIPE_PUBLISHABLE_KEY`                                                                  |
| Optional staging contact mail                                | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `CONTACT_RECEIVER_EMAIL` |
| Optional staging analytics                                   | `NEXT_PUBLIC_PLAUSIBLE_SCRIPT_SRC`                                                        |

If both public Supabase pairs exist, set both to staging. The Expo pair takes precedence. If both server key aliases exist, keep both aligned with staging. Scope live-only mail, Stripe and analytics settings to production. In particular, an inherited `STRIPE_SECRET_KEY` takes precedence over the test publishable key.
