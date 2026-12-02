import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { isValidShareToken } from "@/lib/share-link/preview";

/**
 * `/l/<token>/qr` — the QR code a computer shows for a listing, as SVG.
 *
 * It encodes the listing's share link with `?open=1`. Scanned by a phone with the
 * app, the OS opens the listing in the app (the link is the app's universal /
 * App Link); without the app the request reaches this site, and `?open=1` sends the
 * phone to its store (see ../route.ts). Generated here so the browser never loads
 * the QR library; the token is the only input and it is validated first.
 */

const SHARE_ORIGIN = "https://www.popoutmarket.com.au";

export async function GET(_request: Request, context: { params: Promise<{ token: string }> }) {
  const token = (await context.params).token.toLowerCase();
  if (!isValidShareToken(token)) {
    return new NextResponse("Not found", { status: 404 });
  }
  const svg = await QRCode.toString(`${SHARE_ORIGIN}/l/${token}?open=1`, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 2,
    color: { dark: "#000000", light: "#ffffff" },
  });
  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      // The link never changes for a token, so the image can be cached.
      "Cache-Control": "public, max-age=86400, immutable",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
