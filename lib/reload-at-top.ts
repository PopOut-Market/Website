/**
 * A refreshed homepage starts at the top. Browsers otherwise put a reload back where
 * the reader was, or at a `#second-hand` / `#trust-meter` left in the address by the
 * header links, which on this page lands mid-scroll on the Trust Meter.
 *
 * Only a reload of a homepage (`/en`, `/zh-cn`, …): back and forward still return to
 * the previous position, since automatic restoration is handed back once the page
 * has loaded. Loaded with next/script `beforeInteractive` from the site layout, so it
 * runs before the browser restores the position and React never renders it (React
 * warns about a <script> it renders, and would not run one on a client navigation).
 */
export const RELOAD_AT_TOP = `(function(){try{
var path=location.pathname.replace(/\\/+$/,"");
if(!/^\\/[a-z]{2}(-[a-z]{2})?$/.test(path))return;
var nav=performance.getEntriesByType("navigation")[0];
if(!nav||nav.type!=="reload")return;
history.scrollRestoration="manual";
if(location.hash)history.replaceState(history.state,"",location.pathname+location.search);
var top=function(){window.scrollTo({top:0,left:0,behavior:"instant"})};
top();
addEventListener("load",function(){top();setTimeout(function(){history.scrollRestoration="auto"},0)},{once:true});
}catch(e){}})();`;
