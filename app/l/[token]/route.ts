import { isIosFacebookBrowser } from "@/lib/share-link/facebook-handoff";
import { handoffLocale } from "@/lib/app-handoff-copy";
import { classifyShareAudience, shareBrowserGuide, shareDevice } from "@/lib/share-link/user-agent";
import { androidIntentUrl, shareAppLaunch } from "@/lib/share-link/app-link";
import {
  fetchSharePreview,
  isHousingShareToken,
  isValidShareToken,
  resolveSharedListingId,
  shareCanonicalUrl,
} from "@/lib/share-link/preview";
import { renderShareCrawlerHtml, renderShareInAppBrowserHtml } from "@/lib/share-link/html";
import { inviteCard } from "@/lib/share-link/invite";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/lib/site-config";
import { NextResponse, type NextRequest } from "next/server";

/**
 * `/l/<token>` — listing-share landing route.
 *
 * The mobile app shares listings as https://popoutmarket.com.au/l/<token>. One
 * URL, three audiences (see `lib/share-link/user-agent.ts`):
 *
 *   crawler          -> 200 html, Open Graph card, NO redirect (a redirect kills the preview)
 *   in-app browser   -> 200 html, card + "Open in the app" hand-off + install buttons
 *                       (WeChat/KakaoTalk/LINE/Pinterest, whose scraper and browser
 *                       share one UA)
 *   mobile browser   -> same token-preserving hand-off
 *   unknown device   -> shared card with a download-page link
 *
 * Implemented as a Route Handler rather than a page because it needs exact
 * status codes, per-request User-Agent branching, and response headers that the
 * Metadata API cannot express. It also sidesteps the root-layout question: this
 * repo has no shared `app/layout.tsx` (each branch owns its own <html>), and a
 * Route Handler needs none.
 */

export const runtime = "nodejs";
/** The response depends on the request's User-Agent, so it can never be prerendered or revalidated. */
export const dynamic = "force-dynamic";

const SHARED_HEADERS: Record<string, string> = {
  /**
   * `Vary: User-Agent` is load-bearing, not boilerplate. Without it the CDN is
   * free to cache whichever variant it saw first and hand a crawler's html card
   * to a human (or a store redirect to a crawler, killing every preview). The
   * `no-store` belt-and-braces also keeps a redirect from being cached by the
   * browser — this site has been bitten before by cached redirects surviving a
   * server-side fix.
   */
  "Cache-Control": "no-store, max-age=0",
  Vary: "User-Agent",
  /** Share links must stay out of the index whatever the response type. */
  "X-Robots-Tag": "noindex, nofollow",
};

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ token: string }> },
): Promise<NextResponse> {
  const { token: rawToken } = await context.params;
  const token = (rawToken ?? "").toLowerCase();
  const ua = request.headers.get("user-agent");
  const audience = classifyShareAudience(ua);
  const guide = shareBrowserGuide(ua);
  const url = new URL(request.url);
  const locale = handoffLocale(url.searchParams.get("lang"));
  const invite = inviteCard(rawToken, locale);
  const canLaunch = !!invite || isValidShareToken(token);
  const attempted = url.searchParams.get("open") === "1";
  const device = shareDevice(ua);
  // Reaching this route can mean a blocked hand-off, not an absent app.
  // Facebook iOS preserves the explicit HTTPS link gesture through this redirect.
  // Other embedded clients retain recovery because their redirect handling varies.
  if (
    attempted &&
    device !== "none" &&
    audience !== "crawler" &&
    (audience !== "in-app-browser" || isIosFacebookBrowser(ua)) &&
    canLaunch
  ) {
    return new NextResponse(null, {
      status: 302,
      headers: {
        ...SHARED_HEADERS,
        Location: device === "ios" ? APP_STORE_URL : (invite?.playUrl ?? GOOGLE_PLAY_URL),
      },
    });
  }
  // A web request does not tell us whether the app is installed: the browser may
  // have declined the hand-off. They get the listing's own page on
  // this site, which works without the app and offers the download. The middleware
  // adds their language. Crawlers keep the card below, so chat previews still work.
  if (!invite && audience !== "crawler" && !attempted) {
    const listingId = isHousingShareToken(token) ? null : await resolveSharedListingId(token);
    const listingPage = isHousingShareToken(token)
      ? `/housing/${token.slice(2)}`
      : listingId
        ? `/market/p/${listingId}`
        : null;
    if (listingPage) {
      if (audience !== "in-app-browser") {
        return new NextResponse(null, {
          status: 302,
          headers: { ...SHARED_HEADERS, Location: listingPage },
        });
      }
      // WeChat, KakaoTalk, LINE and Pinterest fetch the preview with the same user
      // agent as their browser, so a redirect would cost the chat its card. Answer
      // with the card and move the browser on with Refresh, which previews ignore.
      const preview = await fetchSharePreview(token);
      return new NextResponse(renderShareCrawlerHtml(preview, shareCanonicalUrl(token)), {
        status: 200,
        headers: {
          ...SHARED_HEADERS,
          "Content-Type": "text/html; charset=utf-8",
          Refresh: `0; url=${listingPage}`,
        },
      });
    }
  }
  // iOS normally treats a link to the current host as another web navigation.
  // Serve the landing document on our production Netlify host so a real tap
  // targets the already-associated www host. Leave preview crawlers untouched.
  const landingUrl =
    device === "ios" &&
    audience !== "crawler" &&
    !attempted &&
    canLaunch &&
    (request.headers.get("host") ?? url.host) === "www.popoutmarket.com.au"
      ? `https://glittery-queijadas-6dd48c.netlify.app/l/${token}${url.searchParams.has("lang") ? `?lang=${locale}` : ""}`
      : null;
  if (landingUrl && (audience === "ios" || guide === "ios-browser")) {
    return new NextResponse(null, {
      status: 307,
      headers: {
        ...SHARED_HEADERS,
        Location: landingUrl,
      },
    });
  }
  // `fetchSharePreview` returns null for unknown tokens, removed listings,
  // malformed tokens and database errors alike — all render the generic card.
  const preview = invite ? null : await fetchSharePreview(token);
  const canonicalUrl = shareCanonicalUrl(token);

  const useHttps = device !== "android" && !attempted && canLaunch;
  const launch = useHttps
    ? {
        buttonUrl:
          canonicalUrl + "?open=1" + (url.searchParams.has("lang") ? `&lang=${locale}` : ""),
      }
    : guide || attempted
      ? null
      : device === "android" && canLaunch
        ? { buttonUrl: androidIntentUrl(token, `${canonicalUrl}?open=1&lang=${locale}`)! }
        : shareAppLaunch(token, device);
  const html =
    audience !== "crawler"
      ? renderShareInAppBrowserHtml(preview, canonicalUrl, launch, {
          invite,
          device,
          locale,
          guide,
          attempted,
          safari: audience === "ios" && /Version\/[\d.]+.*Safari\//i.test(ua ?? ""),
          inApp: audience === "in-app-browser",
        })
      : renderShareCrawlerHtml(preview, canonicalUrl, invite);

  return new NextResponse(html, {
    status: 200,
    headers: {
      ...SHARED_HEADERS,
      "Content-Type": "text/html; charset=utf-8",
      // Some chat browsers and their preview fetchers share a user agent.
      // Keep OG in a 200 response while moving the rendered page off www.
      ...(landingUrl ? { Refresh: `0; url=${landingUrl}` } : {}),
    },
  });
}
