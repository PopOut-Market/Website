# Listing share links (`/l/<token>`) and app association

[Public site checks](public-site-market-housing.md) · [Mobile contract](https://github.com/PopOut-Market/app-v2/blob/develop/docs/features/sharing-app-contract.md)

## What ships where

| Piece                      | File                                            | Status                            |
| -------------------------- | ----------------------------------------------- | --------------------------------- |
| Share landing route        | `app/l/[token]/route.ts`                        | works now, independent of the app |
| Share data + formatting    | `lib/share-link/preview.ts`                     | listings, Community and Rentals   |
| User-Agent classification  | `lib/share-link/user-agent.ts`                  |                                   |
| Card + in-app-browser HTML | `lib/share-link/html.ts`                        |                                   |
| App hand-off URL builders  | `lib/share-link/app-link.ts`                    |                                   |
| Server Supabase client     | `lib/supabase/share-preview-client.ts`          |                                   |
| iOS association            | `public/.well-known/apple-app-site-association` | filled in                         |
| Android association        | `public/.well-known/assetlinks.json`            | filled in                         |

The route and the association files are independent. The route fixes the 404 for
everyone immediately; the association files only start mattering once a mobile
binary that claims the domain is installed.

## The two identity values

1. **Apple Team ID** `YK76NYXM3M` — Apple Developer → Membership details. Goes in
   front of the bundle id: `YK76NYXM3M.au.com.popoutmarket`.
2. **Play App Signing SHA-256** — Play Console → the app → Setup → App integrity
   → _App signing key certificate_.

   This must be the **app signing** key, not the **upload** key. They are
   different certificates and a wrong fingerprint fails silently: Android just
   opens the browser, with no error surfaced anywhere. If App Links stop
   verifying, re-check this value first.

Verify with:

```bash
npm run check:applinks            # file contents
npm run check:applinks -- --live  # contents + live serving on www
```

## Host requirements (the part that is easy to get wrong)

Apple and Google **do not follow redirects** when fetching association files.
The host the app declares must return `200` with `Content-Type: application/json`
directly.

The app claims and shares **`www.popoutmarket.com.au`**, which is already this
site's primary domain — so www serves both files with no redirect and no special
Netlify rule. The apex still 301s to www, which is correct and harmless: the app
does not claim it, and an apex link just redirects into the `/l` route like any
other browser hit. If the apex is ever added back to the app's associated
domains, it needs a path-scoped `status = 200` **rewrite** in `netlify.toml` —
never a redirect, since a competing redirect is what caused this site's apex⇄www
loop before — and that rule must be verified against live Netlify, because it is
unconfirmed whether a custom rule can override the automatic primary-domain
redirect.

`middleware.ts` has to skip `/.well-known` and `/l/`. Without that, the locale
middleware 308s them to `/en/...`. `assetlinks.json` used to escape only by
accident (its `.json` extension matched the static-asset heuristic); the
extensionless `apple-app-site-association` did not.

### Links shared before the host switch

Universal Links match on the URL that was _tapped_, and iOS does not re-evaluate
after a redirect. Apex links already sitting in chat threads
(`https://popoutmarket.com.au/l/<token>`, shared by earlier app builds) will
therefore never deep-link into the app even once it is installed — they 301 to
www and land on the `/l` route, which follows the browser flow below. Use www for direct OS association.

## Route behaviour

For opaque addresses, lowercase the 24 hex digits before lookup. Only one row
with a supported kind and a positive safe integer may choose a destination.
A rejected preview fetch also produces a generic crawler card. Keep housing
UUIDs and invite codes in their own namespaces. Test the canonical QR payload,
store recovery and an unknown link before release.

The live association check compares parsed JSON with both repository files
in addition to the HTTP status, media type and absence of redirects. It checks
the iOS team and path and requires Android URL handling with a nonempty signing
fingerprint list. Separately compare the installed Play certificate and test
a real handoff from another app. Never add development keys to production.

The ordinary shared link preserves the post preview and opens its web detail page
for marketplace and housing posts. Community posts use the hand-off page.
Pure crawlers always receive Open Graph HTML without redirects. Chat browsers
whose preview fetchers share their user agent receive OG HTML with a Refresh to
the detail page, preserving their preview.

`?open=1` is the native-associated target used by the app link and QR codes.
If a normal mobile browser or iOS Facebook/Messenger requests `?open=1`, it
redirects to its store. Other embedded browsers get recovery HTML instead: reaching the server can mean the
browser blocked the installed app, and store redirects can be blocked too.

Pure fetchers are `facebookexternalhit`, `Twitterbot`, `WhatsApp`,
`TelegramBot`, `Slackbot`, `Discordbot`, `LinkedInBot`, `Applebot`,
`redditbot` — each of those apps opens real links in a normal browser with a
normal UA, so no human ever sees what they render.

The in-app-browser bucket is matched **two ways**, because either alone leaves a
hole.

**1. Structural (the general rule).** Some embedded browsers reject native
navigation, including a store website redirecting to a native store scheme.
Detection therefore covers browser shapes as well as named apps:

- Android: the `wv` product token (`...; wv) AppleWebKit...`) that Android
  WebView adds.
- iOS: an iPhone/iPad UA with **no** `Safari/` token. Every real iOS browser —
  Safari, Chrome (`CriOS`), Firefox (`FxiOS`), Edge (`EdgiOS`), DuckDuckGo —
  carries one; WKWebView-hosted browsers usually do not.

This covers Snapchat, TikTok, Threads and anything else that ships an embedded
browser, without anyone having to maintain a list.

The failure modes are deliberately asymmetric: a false positive costs a real
browser user one extra tap on a page that already shows both store buttons, a
false negative is an infinite spinner. The rule errs toward the hybrid page.

**2. Named apps.** Still required for two reasons:

- Its scraper and its embedded browser send the same token, so a hit cannot be
  attributed to either — `MicroMessenger` (WeChat), `KakaoTalk`, `Line/`,
  `Pinterest`. One hybrid document satisfies both readers; treating them as pure
  crawlers would strand real people on a dead-end card, and redirecting them
  would kill every preview.
- It appends its token to a **complete** Safari UA, so it still carries
  `Safari/` and the structural check cannot see it. **LINE and KakaoTalk both do
  this** — which is exactly why the structural rule alone is not sufficient.
- Meta's surfaces: `FBAN`, `FBAV`, `FB_IAB`, `Messenger`, `Instagram`.

`Line` is matched as `\bLine\/` rather than a bare substring — a
case-insensitive `line/` also appears inside ordinary words ("Airline/"), and a
false positive there would strand a real visitor on the HTML page.

Order is: named in-app browsers → pure crawlers → structural webview → real
browsers. Crawlers are checked before the structural rule so a fetcher can never
be mistaken for a human.

Unknown token, removed listing, taken-down listing, banned seller, unpublished
or taken-down community post, malformed token and database error all produce the
**same** generic card — no title, no price, no reason. The RPCs apply those
visibility gates server-side and simply return zero rows.

Every response carries `Vary: User-Agent` and `Cache-Control: no-store`. The
`Vary` is load-bearing: without it the CDN may cache one variant and serve a
crawler's HTML to a human, or a store redirect to a crawler (killing every
preview).

## Opening the app from an in-app browser

Browser support for native hand-offs varies. A shared page opening successfully
does not prove that its browser can open the app or store. iOS Messenger was
observed rejecting the custom scheme with URL error -1002, then rejecting the
App Store’s redirect to a non-HTTP(S) scheme.

On iOS Facebook/Messenger, localized marketplace and housing detail requests to
`www.popoutmarket.com.au` redirect to the **same detail path** on the existing
production Netlify host. Content, locale and query parameters are preserved.
The visible Chat/download control is a real anchor directly to
`https://www.popoutmarket.com.au/l/<token>?open=1&lang=<locale>`.
The detail document must be on a different host from this associated URL: iOS
otherwise treats the tap as continued web browsing. There is no intermediate
hand-off page after tapping Chat. The browser header displays the existing
Netlify hostname on these detail pages; canonical metadata and shared post URLs
remain on www. Community posts already use that host for their preview page.

The redirect is limited to iOS Facebook/Messenger detail pages. Instagram,
WhatsApp, LINE, KakaoTalk, WeChat, Android, crawlers, APIs and association files
retain their existing entry paths. Other iOS clients keep their custom-scheme
attempt and Android keeps its package-pinned intent. Recovery for in-app Android
intents points to the preserved post URL, while normal Android retains its Play
Store fallback.

A stalled native anchor reveals the shared recovery dialog after 1.5 seconds;
backgrounding, navigation, closing or unmounting cancels pending work. The timer
does not claim to detect installation. If the Facebook HTTPS app link reaches
the server, its response redirects directly to the App Store while retaining
the initiating gesture. USB XCTest confirmed this redirect opens the native
store; a delayed JavaScript navigation is not equivalent. Direct HTTPS store
anchors remain available for the other recovery paths. Store actions and a
selectable post URL remain available when a host browser declines the hand-off.
Clipboard rejection selects the visible link. Recovery copy supports eight
locales. The public `/l/` recovery response also works without JavaScript.

USB XCTest on iPhone 14 Pro / iOS 27.2.1 / Messenger 579 confirmed that both
same-window and new-window custom-scheme anchors fail, while the cross-host HTTPS
Universal Link opens PopOut and a directly tapped HTTPS App Store link opens the
native App Store. This does not establish support in every Facebook version or
Android browser. The production deployment still needs an end-to-end check of
its own middleware redirect and button; testing a diagnostic host is not evidence
that a production deployment has shipped.

## Two kinds behind one address

`/l/<token>` resolves to **either a marketplace listing or a community post**
(community share backend live on production 2026-08-05, verified under anon).

The app hand-off needed no change: both kinds share the `/l/<token>` address, so
the scheme and intent URLs are kind-agnostic. One card renders both, in the
single `previewBlock` of `renderShareInAppBrowserHtml` — deliberately still the
only part of that page that reads `preview`.

**The community card carries the post's title, neighbourhood and photo and
nothing else.** Never the body, never replies, never poll options, never anything
identifying the author (community-share.md 3.33). That is a privacy contract, not
a layout preference — it does not get relaxed to fill space in the card, and it
binds `og:description` too, which is therefore **the neighbourhood, not an
excerpt**. The database enforces its half: `get_community_share_preview` returns
only those three columns, and `CommunitySharePreview` has no field for anything
else, so there is nothing to leak even by accident.

### The wrong-bucket trap

Listing photos live in `post_images`; community photos live in
`community_post_images`. **The path shape inside them is identical**, so a
wrong-bucket URL is perfectly well-formed and simply 404s — a blank thumbnail in
someone's chat thread, with nothing logged anywhere. Verified against the real
production photo: the right bucket returns `200 image/png`, the wrong one `400`.

The bucket is therefore derived from the resolved kind via `PHOTO_BUCKETS` in
`preview.ts` and never assumed. `sharePreviewImageUrl` takes the whole preview
rather than a bare path precisely so the kind cannot be dropped on the floor at a
call site.

## Data source

Three RPCs, all anon-callable `STABLE SECURITY DEFINER`, read in a fixed order:

1. `resolve_share_link(p_share_token text)` → `(kind, target_id)`, where `kind`
   is `'listing'` or `'community_post'`. No row for an unknown, empty or
   ambiguous address.
2. then **exactly one** of `get_share_preview` (listing → `title`,
   `price_cents`, `suburb_name`, `photo_path`) or
   `get_community_share_preview` (post → `title`, `suburb_name`, `photo_path`).

**Resolve first, then fetch the matching preview. Never try one preview and fall
back to the other on an empty result.** An ordered guess-chain is forbidden by
community-share.md 3.30: the two previews have independent visibility gates, so a
listing that is merely hidden could fall through and be rendered as whatever the
second lookup happened to find — an address showing the wrong kind of thing
entirely. The resolver is the only authority on which kind a token is. An
unrecognised `kind` string renders the generic card rather than being guessed at,
so adding a third kind server-side degrades safely until this repo knows about it.

`RPC_TIMEOUT_MS` is one budget for the **whole** sequence — a single deadline is
created up front and handed to both calls, so adding the resolver did not double
the time a crawler can be made to wait.

Nothing else is read; the underlying tables are RLS-locked to anon.
`suburb_name` is a `LEFT JOIN` and can be null, in which case a listing card
shows the price alone.

Share tokens landed in **production** on 2026-07-28, so this route reads the
same project as the rest of the site: `EXPO_PUBLIC_SUPABASE_*`, falling back to
`NEXT_PUBLIC_SUPABASE_*`. No per-route pointer, and no new variable to set.

While tokens lived only in v2 staging the route had its own `SHARE_SUPABASE_*`
override (and a bare `SUPABASE_*` tier). Both are gone. A staging
`SHARE_SUPABASE_URL` left behind in Netlify is exactly what made every
production share link render the generic card — a wrong project and a
nonexistent token look identical downstream, so the failure was silent. If those
two variables are still set in Netlify or in a local `.env`, they are now dead
config and can be deleted. Do not reintroduce an override tier; point the whole
site at another project if you need to test against one.

## Verifying a change to this route

**On the live www deploy only — never on a Netlify deploy preview.** The Deploy
Preview context bakes a third Supabase project, which has none of these tokens,
so a perfectly good token legitimately renders the generic card there and a
correct fix looks broken. (To find out which project a build points at, grep its
shipped `/_next/static/chunks/*.js` for `*.supabase.co`.)

The standing check is a crawler-UA fetch of a **known-good token compared against
a made-up one**. Both must be requested, every time: the route swallows unknown
token, timeout, 401 and bad config into the same generic card, so nothing logs
and a broken data path is invisible from one request. The real card for the good
token and the generic card for the invented one is the pass; the real card for
both means the visibility gate broke.

```bash
UA='facebookexternalhit/1.1'
curl -sA "$UA" https://www.popoutmarket.com.au/l/<real-token>   | grep 'og:title'
curl -sA "$UA" https://www.popoutmarket.com.au/l/a1b2c3d4e5f60718293a4b5c | grep 'og:title'
```

For the app hand-off, use an iOS Messenger UA and verify the detail-page host
redirect followed by the real HTTPS app anchor. Also verify the explicit store
action when the native hand-off is unavailable. Native execution requires a real
device check; response HTML alone does not prove it.

## og:image and WebP

Listing photos are stored as `.webp`. WhatsApp, KakaoTalk and Facebook render
WebP unreliably, which would mean a blank thumbnail on the channels this app is
actually shared through. `og:image` therefore points at Supabase Storage's
image-transform endpoint (`/storage/v1/render/image/public/...`). The add-on is
enabled on both the staging and production projects.

`format=origin` on that URL is load-bearing despite its name. Without it the
transform content-negotiates on the request's `Accept` header and returns WebP
to any fetcher that advertises it — re-creating the exact problem. With it the
response is deterministically JPEG or PNG regardless of `Accept` (verified
against both projects).

The markup deliberately emits **no** `og:image:width` / `og:image:height`. The
transform crops toward 1200×630 but never upscales, so real responses come back
at whatever the source photo could supply (810×630, 499×630, …). Declaring
dimensions we do not serve is worse than declaring none.

Set `SHARE_OG_IMAGE_MODE=object` to fall back to the plain public object URL if
the add-on is ever turned off — note that mode serves the original `.webp` bytes
and carries the WebP caveat above.

Listings with no photo fall back to the site's own `/opengraph-image` card.
