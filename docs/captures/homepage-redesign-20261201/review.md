# Homepage redesign review

The baseline and redesign were built locally against the same public staging feed. The comparisons below use prerendered HTML before hydration.

## Files changed

| File | Change |
|---|---|
| `app/(site)/[locale]/page.tsx` | Fetch three secondhand listings and active suburb names on the server. Remove shop and suburb-count reads. |
| `components/home-page-content.tsx` | Render the hero, market and room tiles, Trust Meter profiles, closing buttons and Explore links. Handle unavailable listing thumbnails. |
| `components/home-page.css` | Scope the responsive layout, demo phone, cards and chip layers to the homepage. |
| `components/home-phone.tsx` | Render both demo feeds and floating cards. Switch every four seconds unless reduced motion or a manual selection is active. |
| `components/home-trust-chip.tsx`, `components/home-quokka.json` | Port the app’s thresholds, interpolated score colours, gradients and layered mascot artwork. |
| `components/site-chrome.tsx` | Update shared navigation. The icon and wordmark link home together. A separate globe opens the language picker. |
| `components/free-download-link.tsx` | Route iPhone, iPad and Android taps to the existing stores. Desktop opens the existing localized two-store download page. |
| `public/images/popout-home-icon.png` | Use the icon supplied with the mockup. |
| `app/globals.css` | Add Tailwind theme names and styles for the shared header and download button. |
| `lib/site-i18n.ts` | Add homepage copy in all eight locales. |
| `CLAUDE.md` | Update the project introduction and positioning. |
| `docs/captures/homepage-redesign-20261201/` | Full-page captures, SEO diff and owner review. |

## Captures

| Locale | Desktop, 1440 px | Mobile, 390 px |
|---|---|---|
| en | [secondhand](en-1440-secondhand.png) · [share](en-1440-share.png) | [secondhand](en-390-secondhand.png) · [share](en-390-share.png) |
| ko | [secondhand](ko-1440-secondhand.png) · [share](ko-1440-share.png) | [secondhand](ko-390-secondhand.png) · [share](ko-390-share.png) |
| zh-cn | [secondhand](zh-cn-1440-secondhand.png) · [share](zh-cn-1440-share.png) | [secondhand](zh-cn-390-secondhand.png) · [share](zh-cn-390-share.png) |
| zh-tw | [secondhand](zh-tw-1440-secondhand.png) · [share](zh-tw-1440-share.png) | [secondhand](zh-tw-390-secondhand.png) · [share](zh-tw-390-share.png) |

## Typography, terminology and header follow-up

| File | Change since 08f734f |
|---|---|
| `app/(site)/[locale]/page.tsx` | Format visible listing prices with the plain dollar prefix. Segment Chinese and Japanese listing titles on the server. |
| `components/home-page-content.tsx` | Mark the homepage language and add optional breaks at listing word boundaries. Give the hero accent its own line. |
| `components/home-page.css` | Keep the accent whole, balance mobile headlines and CJK text, preserve Korean word boundaries and adjust narrow tile captions. |
| `lib/site-i18n.ts` | Align localized Share and Rent terms with the app. Add Japanese phrase boundaries. |
| `components/home-phone.tsx` | Reuse the localized Share label in both states and preserve the original English phone copy. |
| `components/site-chrome.tsx` | Make the icon and wordmark one localized home link. Give the language picker a dedicated globe button. |
| `app/globals.css` | Group the globe with the download button and style its hit area. |
| Capture directory | Refresh the 16 requested full-page captures, raw SEO diff and review. Include the Spanish wrapping example. |

Chrome measured the following H1 lines at a 390 px viewport. The last line in each cell is the orange accent. App terms come from `housing_mode_share` and `housing_mode_rent` in each corresponding `app-v2/src/i18n/locales/*.ts` file.

| Locale | H1, line by line | Header | Card | Phone Share tab | App Share / Rent |
|---|---|---|---|---|---|
| en | Secondhand & room share<br>near you | Room share | Room share & rent | Share | Share / Rent |
| ko | 중고거래도 방 구하기도<br>우리 동네에서 | 쉐어 | 쉐어 & 렌트 | 쉐어 | 쉐어 / 렌트 |
| zh-cn | 淘二手， 找合租，<br>就在你附近 | 合租 | 合租和整租 | 合租 | 合租 / 整租 |
| zh-tw | 逛二手、 找合租，<br>就在你附近 | 合租 | 合租與整租 | 合租 | 合租 / 整租 |
| ja | 中古品も シェアする部屋も<br>ご近所で | シェア | シェア・賃貸 | シェア | シェア / 賃貸 |
| vi | Đồ cũ và phòng ở ghép<br>ngay gần bạn | Ở ghép | Ở ghép và thuê nhà | Ở ghép | Ở ghép / Thuê nhà |
| fr | Occasions et colocations<br>près de chez vous | Colocation | Colocation et location | Colocation | Colocation / Location |
| es | Segunda mano y<br>pisos compartidos<br>cerca de ti | Compartir | Compartir y alquilar | Compartir | Compartir / Alquilar |

English retains “Housing” in the Secondhand demo state and “Share” in the Share state. The Spanish lead takes two lines, followed by its intact accent. [Spanish at 390 px](es-390-secondhand.png)

All eight desktop titles occupied three lines at 1440 px. The globe opened the language picker at both widths, and clicking the icon on the Korean FAQ returned to the Korean homepage.

The Korean, Chinese and Japanese page text was checked at 390 and 1440 px in both states. The Korean Trust Meter paragraph keeps 다른 together. Chinese listing captions can break between words, and Japanese labels have phrase breaks for narrow cards. All eight locales displayed $12, $25 and $35 for the three staging listings. The formatter used by the market pages is unchanged.

## Built HTML comparisons

- `/en` — all 29 title, meta, canonical and alternate tags match. WebSite, Organization and MobileApplication match. WebPage differs only in its existing render-time dateModified. ItemList changes from six entries to the original first three.
- `/ko` — all 29 title, meta, canonical and alternate tags match. WebSite, Organization and MobileApplication match. WebPage differs only in its existing render-time dateModified. ItemList changes from six entries to the original first three.
- `/zh-cn` — all 29 title, meta, canonical and alternate tags match. WebSite, Organization and MobileApplication match. WebPage differs only in its existing render-time dateModified. ItemList changes from six entries to the original first three.

The [full head and JSON-LD diff](seo.diff) includes generated CSS and JavaScript asset references. The footer HTML matches byte for byte in the three audited locales.

## Internal links in the homepage body

Each list follows document order and includes repeated destinations. Header and footer navigation sit outside this inventory. Both store badges use external URLs.

<details><summary>/en</summary>

**Before**

- `/en/market`
- `/en/market/p/2971`
- `/en/market/p/2871`
- `/en/market/p/2848`
- `/en/market/p/2875`
- `/en/market/p/2866`
- `/en/market/p/2858`
- `/en/market`
- `/en/melbourne-cbd-asian-grocery-guide`
- `/en/melbourne-suburbs/melbourne-cbd`
- `/en/melbourne-suburbs/carlton`
- `/en/melbourne-suburbs/parkville`
- `/en/melbourne-suburbs/southbank`
- `/en/melbourne-suburbs/docklands`
- `/en/melbourne-suburbs/fitzroy`
- `/en/melbourne-suburbs/north-melbourne`
- `/en/melbourne-suburbs/south-wharf`
- `/en/melbourne-suburbs`

**After**

- `/download?lang=en`
- `/en/market/p/2971`
- `/en/market/p/2871`
- `/en/market/p/2848`
- `/en/market`
- `/download?lang=en`
- `/en/melbourne-suburbs/melbourne-cbd`
- `/en/melbourne-suburbs/carlton`
- `/en/melbourne-suburbs/parkville`
- `/en/melbourne-suburbs/southbank`
- `/en/melbourne-suburbs/docklands`
- `/en/melbourne-suburbs/fitzroy`
- `/en/melbourne-suburbs/north-melbourne`
- `/en/melbourne-suburbs/south-wharf`
- `/en/melbourne-suburbs`
- `/en/melbourne-cbd-asian-grocery-guide`

</details>

<details><summary>/ko</summary>

**Before**

- `/ko/market`
- `/ko/market/p/2971`
- `/ko/market/p/2871`
- `/ko/market/p/2848`
- `/ko/market/p/2875`
- `/ko/market/p/2866`
- `/ko/market/p/2858`
- `/ko/market`
- `/ko/melbourne-cbd-asian-grocery-guide`
- `/ko/melbourne-suburbs/melbourne-cbd`
- `/ko/melbourne-suburbs/carlton`
- `/ko/melbourne-suburbs/parkville`
- `/ko/melbourne-suburbs/southbank`
- `/ko/melbourne-suburbs/docklands`
- `/ko/melbourne-suburbs/fitzroy`
- `/ko/melbourne-suburbs/north-melbourne`
- `/ko/melbourne-suburbs/south-wharf`
- `/ko/melbourne-suburbs`

**After**

- `/download?lang=ko`
- `/ko/market/p/2971`
- `/ko/market/p/2871`
- `/ko/market/p/2848`
- `/ko/market`
- `/download?lang=ko`
- `/ko/melbourne-suburbs/melbourne-cbd`
- `/ko/melbourne-suburbs/carlton`
- `/ko/melbourne-suburbs/parkville`
- `/ko/melbourne-suburbs/southbank`
- `/ko/melbourne-suburbs/docklands`
- `/ko/melbourne-suburbs/fitzroy`
- `/ko/melbourne-suburbs/north-melbourne`
- `/ko/melbourne-suburbs/south-wharf`
- `/ko/melbourne-suburbs`
- `/ko/melbourne-cbd-asian-grocery-guide`

</details>

<details><summary>/zh-cn</summary>

**Before**

- `/zh-cn/market`
- `/zh-cn/market/p/2971`
- `/zh-cn/market/p/2871`
- `/zh-cn/market/p/2848`
- `/zh-cn/market/p/2875`
- `/zh-cn/market/p/2866`
- `/zh-cn/market/p/2858`
- `/zh-cn/market`
- `/zh-cn/melbourne-cbd-asian-grocery-guide`
- `/zh-cn/melbourne-suburbs/melbourne-cbd`
- `/zh-cn/melbourne-suburbs/carlton`
- `/zh-cn/melbourne-suburbs/parkville`
- `/zh-cn/melbourne-suburbs/southbank`
- `/zh-cn/melbourne-suburbs/docklands`
- `/zh-cn/melbourne-suburbs/fitzroy`
- `/zh-cn/melbourne-suburbs/north-melbourne`
- `/zh-cn/melbourne-suburbs/south-wharf`
- `/zh-cn/melbourne-suburbs`

**After**

- `/download?lang=zh-Hans`
- `/zh-cn/market/p/2971`
- `/zh-cn/market/p/2871`
- `/zh-cn/market/p/2848`
- `/zh-cn/market`
- `/download?lang=zh-Hans`
- `/zh-cn/melbourne-suburbs/melbourne-cbd`
- `/zh-cn/melbourne-suburbs/carlton`
- `/zh-cn/melbourne-suburbs/parkville`
- `/zh-cn/melbourne-suburbs/southbank`
- `/zh-cn/melbourne-suburbs/docklands`
- `/zh-cn/melbourne-suburbs/fitzroy`
- `/zh-cn/melbourne-suburbs/north-melbourne`
- `/zh-cn/melbourne-suburbs/south-wharf`
- `/zh-cn/melbourne-suburbs`
- `/zh-cn/melbourne-cbd-asian-grocery-guide`

</details>

<details><summary>/zh-tw</summary>

**Before**

- `/zh-tw/market`
- `/zh-tw/market/p/2971`
- `/zh-tw/market/p/2871`
- `/zh-tw/market/p/2848`
- `/zh-tw/market/p/2875`
- `/zh-tw/market/p/2866`
- `/zh-tw/market/p/2858`
- `/zh-tw/market`
- `/zh-tw/melbourne-cbd-asian-grocery-guide`
- `/zh-tw/melbourne-suburbs/melbourne-cbd`
- `/zh-tw/melbourne-suburbs/carlton`
- `/zh-tw/melbourne-suburbs/parkville`
- `/zh-tw/melbourne-suburbs/southbank`
- `/zh-tw/melbourne-suburbs/docklands`
- `/zh-tw/melbourne-suburbs/fitzroy`
- `/zh-tw/melbourne-suburbs/north-melbourne`
- `/zh-tw/melbourne-suburbs/south-wharf`
- `/zh-tw/melbourne-suburbs`

**After**

- `/download?lang=zh-Hant`
- `/zh-tw/market/p/2971`
- `/zh-tw/market/p/2871`
- `/zh-tw/market/p/2848`
- `/zh-tw/market`
- `/download?lang=zh-Hant`
- `/zh-tw/melbourne-suburbs/melbourne-cbd`
- `/zh-tw/melbourne-suburbs/carlton`
- `/zh-tw/melbourne-suburbs/parkville`
- `/zh-tw/melbourne-suburbs/southbank`
- `/zh-tw/melbourne-suburbs/docklands`
- `/zh-tw/melbourne-suburbs/fitzroy`
- `/zh-tw/melbourne-suburbs/north-melbourne`
- `/zh-tw/melbourne-suburbs/south-wharf`
- `/zh-tw/melbourne-suburbs`
- `/zh-tw/melbourne-cbd-asian-grocery-guide`

</details>

<details><summary>/ja</summary>

**Before**

- `/ja/market`
- `/ja/market/p/2971`
- `/ja/market/p/2871`
- `/ja/market/p/2848`
- `/ja/market/p/2875`
- `/ja/market/p/2866`
- `/ja/market/p/2858`
- `/ja/market`
- `/ja/melbourne-suburbs/melbourne-cbd`
- `/ja/melbourne-suburbs/carlton`
- `/ja/melbourne-suburbs/parkville`
- `/ja/melbourne-suburbs/southbank`
- `/ja/melbourne-suburbs/docklands`
- `/ja/melbourne-suburbs/fitzroy`
- `/ja/melbourne-suburbs/north-melbourne`
- `/ja/melbourne-suburbs/south-wharf`
- `/ja/melbourne-suburbs`

**After**

- `/download?lang=ja`
- `/ja/market/p/2971`
- `/ja/market/p/2871`
- `/ja/market/p/2848`
- `/ja/market`
- `/download?lang=ja`
- `/ja/melbourne-suburbs/melbourne-cbd`
- `/ja/melbourne-suburbs/carlton`
- `/ja/melbourne-suburbs/parkville`
- `/ja/melbourne-suburbs/southbank`
- `/ja/melbourne-suburbs/docklands`
- `/ja/melbourne-suburbs/fitzroy`
- `/ja/melbourne-suburbs/north-melbourne`
- `/ja/melbourne-suburbs/south-wharf`
- `/ja/melbourne-suburbs`

</details>

<details><summary>/vi</summary>

**Before**

- `/vi/market`
- `/vi/market/p/2971`
- `/vi/market/p/2871`
- `/vi/market/p/2848`
- `/vi/market/p/2875`
- `/vi/market/p/2866`
- `/vi/market/p/2858`
- `/vi/market`
- `/vi/melbourne-suburbs/melbourne-cbd`
- `/vi/melbourne-suburbs/carlton`
- `/vi/melbourne-suburbs/parkville`
- `/vi/melbourne-suburbs/southbank`
- `/vi/melbourne-suburbs/docklands`
- `/vi/melbourne-suburbs/fitzroy`
- `/vi/melbourne-suburbs/north-melbourne`
- `/vi/melbourne-suburbs/south-wharf`
- `/vi/melbourne-suburbs`

**After**

- `/download?lang=vi`
- `/vi/market/p/2971`
- `/vi/market/p/2871`
- `/vi/market/p/2848`
- `/vi/market`
- `/download?lang=vi`
- `/vi/melbourne-suburbs/melbourne-cbd`
- `/vi/melbourne-suburbs/carlton`
- `/vi/melbourne-suburbs/parkville`
- `/vi/melbourne-suburbs/southbank`
- `/vi/melbourne-suburbs/docklands`
- `/vi/melbourne-suburbs/fitzroy`
- `/vi/melbourne-suburbs/north-melbourne`
- `/vi/melbourne-suburbs/south-wharf`
- `/vi/melbourne-suburbs`

</details>

<details><summary>/fr</summary>

**Before**

- `/fr/market`
- `/fr/market/p/2971`
- `/fr/market/p/2871`
- `/fr/market/p/2848`
- `/fr/market/p/2875`
- `/fr/market/p/2866`
- `/fr/market/p/2858`
- `/fr/market`
- `/fr/melbourne-suburbs/melbourne-cbd`
- `/fr/melbourne-suburbs/carlton`
- `/fr/melbourne-suburbs/parkville`
- `/fr/melbourne-suburbs/southbank`
- `/fr/melbourne-suburbs/docklands`
- `/fr/melbourne-suburbs/fitzroy`
- `/fr/melbourne-suburbs/north-melbourne`
- `/fr/melbourne-suburbs/south-wharf`
- `/fr/melbourne-suburbs`

**After**

- `/download?lang=fr`
- `/fr/market/p/2971`
- `/fr/market/p/2871`
- `/fr/market/p/2848`
- `/fr/market`
- `/download?lang=fr`
- `/fr/melbourne-suburbs/melbourne-cbd`
- `/fr/melbourne-suburbs/carlton`
- `/fr/melbourne-suburbs/parkville`
- `/fr/melbourne-suburbs/southbank`
- `/fr/melbourne-suburbs/docklands`
- `/fr/melbourne-suburbs/fitzroy`
- `/fr/melbourne-suburbs/north-melbourne`
- `/fr/melbourne-suburbs/south-wharf`
- `/fr/melbourne-suburbs`

</details>

<details><summary>/es</summary>

**Before**

- `/es/market`
- `/es/market/p/2971`
- `/es/market/p/2871`
- `/es/market/p/2848`
- `/es/market/p/2875`
- `/es/market/p/2866`
- `/es/market/p/2858`
- `/es/market`
- `/es/melbourne-suburbs/melbourne-cbd`
- `/es/melbourne-suburbs/carlton`
- `/es/melbourne-suburbs/parkville`
- `/es/melbourne-suburbs/southbank`
- `/es/melbourne-suburbs/docklands`
- `/es/melbourne-suburbs/fitzroy`
- `/es/melbourne-suburbs/north-melbourne`
- `/es/melbourne-suburbs/south-wharf`
- `/es/melbourne-suburbs`

**After**

- `/download?lang=es`
- `/es/market/p/2971`
- `/es/market/p/2871`
- `/es/market/p/2848`
- `/es/market`
- `/download?lang=es`
- `/es/melbourne-suburbs/melbourne-cbd`
- `/es/melbourne-suburbs/carlton`
- `/es/melbourne-suburbs/parkville`
- `/es/melbourne-suburbs/southbank`
- `/es/melbourne-suburbs/docklands`
- `/es/melbourne-suburbs/fitzroy`
- `/es/melbourne-suburbs/north-melbourne`
- `/es/melbourne-suburbs/south-wharf`
- `/es/melbourne-suburbs`

</details>

Only listings four through six lose their destinations, as approved. The hero and market section previously linked to the same market URL. The market card keeps one link. Explore keeps the eight individual suburb links in this build, the suburb hub, and the grocery guide for English, Korean and both Chinese locales. The hub also remains in the footer.

## Other pages

Compared the rendered page slot (normalizing ISO timestamps) and raw footer on 356 other shared-header pages. All matched. The 59 remaining standalone HTML files also matched after removing script, style and preload markup.

## Removed visible copy

The following inventory uses the old page’s rendered text blocks in each locale. It includes old listing captions and the unlinked coverage sample. Shared labels that still appear are omitted.

<details><summary>/en</summary>

- Everything happening in M e l b o u r n e C B D
- PopOut is the neighbourhood app for Melbourne, made by PopOut Market. Buy and sell second-hand with verified neighbours nearby, find local shops and deals, and ask your neighbours anything — each of you writing in your own language.
- Verified by an Australian mobile number and a one-time location check. Free on iOS and Android. Live in 574 Melbourne suburbs.
- Get the app
- Browse second-hand near you
- Buy and sell second-hand with neighbours nearby
- Every listing comes from someone who lives near you, and you hand it over in person. Filter by Giveaway or Under $20, or browse by category.
- All Giveaway Under $20
- USB first-race
- USB pair draft
- USB QA draft
- Say it once. Everyone understands
- Your messages are translated instantly — type in your language, they read in theirs.
- 🇨🇳 中文
- 这个桌子还在吗？
- 🇰🇷 한국어
- 이 테이블 아직 있나요?
- Snap a photo. AI does the rest
- Take a photo and AI generates the title, category, and description — you just set the price.
- 🪑
- ✦ Title
- Wooden Dining Table
- ✦ Category
- Furniture
- ✦ Description
- Solid oak dining table, seats 4–6. Minor surface scratches, great condition overall.
- Add a whole room's photos at once — PopOut sorts them into separate drafts.
- Local shops on the map
- The Map tab pins shops across Melbourne CBD. Tap one for its address, directions and photo.
- As of October 2026, shops can’t post offers on the map in the app yet, and the map says “Offers from local shops are on the way”.
- As of October 2026, Melbourne shop owners can’t yet claim their shop on the map in the app and keep its details up to date, but we’re testing a way to do that, free while we launch.
- Ask your neighbours anything
- Community, under Discover, is where neighbourhood life happens: local deals, questions about your area, recommendations, and people looking to buy. The PopOut team keeps posting specials from CBD Asian grocers under Local deals. Write in your language, they read it in theirs.
- Local deals What neighbours have found on sale at shops nearby.
- Ask & News Questions about the area, and what is going on in it.
- Local life Recommendations and everyday know-how from people who live here.
- Looking to buy Wanted posts, for when it is not on the market yet.
- Other Anything that does not fit the other four.
- Real neighbours, not anonymous accounts
- Every account is verified with an Australian mobile number and a one-time location check that confirms your suburb and is then discarded, re-checked every 30 days. The PopOut Market Rules are published in eight languages and readable without an account, and anything can be reported, restricted and appealed.
- Australian mobile number
- One-time location check
- Re-checked every 30 days
- If something goes wrong
- Report any listing, post or message.
- What breaks the rules gets restricted.
- The person restricted can appeal, once.
- Live in 574 Melbourne suburbs
- The name PopOut means "step outside, connect with your neighbours." Through this little app, we hope to break the cold indifference of big-city life and fill every Melbourne neighbourhood with the warmth of mutual help.
- As of October 2026, more than 1,000 Melbourne neighbours have joined PopOut, and more than 2,000 items have been listed on it since launch.
- Abbotsford
- Bacchus Marsh
- Berwick
- Brighton East
- Cannons Creek
- Christmas Hills
- Cranbourne
- Dewhurst
- Endeavour Hills
- Fraser Rise
- Hampton
- Humevale
- Kilsyth
- Long Forest
- Melton West
- Moorooduc
- Niddrie
- Pascoe Vale
- Ringwood
- Seville East
- St Kilda East
- Thornbury
- Vervale
- West Melbourne

</details>

<details><summary>/ko</summary>

- M e l b o u r n e C B D 에서 지금 일어나는 일
- PopOut은 PopOut Market이 만든 멜버른 동네 생활 앱입니다. 가까이 사는 인증된 이웃과 중고를 사고팔고, 동네 가게와 할인 정보를 찾고, 이웃에게 무엇이든 물어보세요 — 각자 자기 언어로 쓰면 됩니다.
- 호주 휴대폰 번호와 한 번의 위치 확인으로 인증합니다. iOS와 Android에서 무료. 멜버른 574개 지역에서 이용할 수 있습니다.
- 앱 다운로드
- 내 주변 중고 상품 둘러보기
- 가까운 이웃 과 중고를 사고파세요
- 모든 상품은 가까이 사는 이웃이 올린 것이고, 물건은 직접 만나서 건넵니다. 무료 나눔이나 $20 이하로 걸러 보거나 카테고리별로 둘러보세요.
- 전체 무료 나눔 $20 이하
- USB first-race
- USB pair draft
- USB QA draft
- 한 번 말하면, 모두가 이해합니다
- 내 언어로 보내면, 상대방은 자기 언어로 받아요. 번역은 자동입니다.
- 🇨🇳 中文
- 这个桌子还在吗？
- 🇰🇷 한국어
- 이 테이블 아직 있나요?
- 사진 한 장이면 AI가 알아서
- 사진을 찍으면 AI가 제목, 카테고리, 설명을 자동 생성 — 가격만 입력하세요.
- 🪑
- ✦ 제목
- Wooden Dining Table
- ✦ 카테고리
- Furniture
- ✦ 설명
- Solid oak dining table, seats 4–6. Minor surface scratches, great condition overall.
- 방 안 물건을 한꺼번에 찍어 올려 보세요 — PopOut이 물건별 등록 초안으로 나눠 줍니다.
- 지도 로 보는 동네 가게
- '지도' 탭에 멜버른 CBD 가게들이 표시됩니다. 가게를 누르면 주소, 길찾기, 사진을 볼 수 있습니다.
- 2026년 10월 기준, 가게는 아직 앱 지도에 혜택을 올릴 수 없고, 지도에는 '동네 가게의 다양한 혜택을 준비하고 있어요'라고 나옵니다.
- 2026년 10월 기준, 멜버른의 가게 주인은 아직 앱 지도에서 자기 가게를 등록하고 정보를 고칠 수 없으며, 출시 기간에는 무료로 쓸 수 있도록 이 기능을 시험하고 있습니다.
- 이웃에게 무엇이든 물어보세요
- '둘러보기' 안의 '동네 생활'에는 동네 할인 정보, 우리 동네에 대한 궁금증, 추천, 그리고 물건을 구하는 사람들이 모입니다. PopOut 팀은 '동네 할인'에 CBD 아시안 마트 할인 정보를 꾸준히 올립니다. 내 언어로 쓰면 상대는 자기 언어로 읽습니다.
- 동네 할인 이웃이 근처 가게에서 찾은 할인 소식.
- 질문과 소식 동네에 대한 궁금증과 지금 일어나는 일.
- 동네 생활 여기 사는 사람들의 추천과 생활 요령.
- 삽니다 마켓에 아직 없는 물건을 찾는 글.
- 기타 앞의 네 가지에 해당하지 않는 글.
- 익명 계정이 아니라 진짜 이웃 입니다
- 모든 계정은 호주 휴대폰 번호와 한 번의 위치 확인으로 인증합니다. 위치 정보는 거주 지역만 확인한 뒤 바로 삭제되고, 30일마다 다시 확인합니다. PopOut Market 이용 규칙은 8개 언어로 공개되어 계정 없이도 읽을 수 있으며, 무엇이든 신고하고 제한할 수 있고 이의도 제기할 수 있습니다.
- 호주 휴대폰 번호
- 한 번의 위치 확인
- 30일마다 재확인
- 문제가 생겼을 때
- 상품, 게시글, 메시지 무엇이든 신고할 수 있습니다.
- 규칙을 어기면 제한됩니다.
- 제한된 사람은 한 번 이의를 제기할 수 있습니다.
- 지금 멜버른 574 개 지역 에서 이용할 수 있어요
- PopOut은 ‘밖으로 나와 이웃과 연결하라’는 뜻을 담고 있습니다. 이 작은 앱으로 대도시의 차가움을 깨고, 멜버른 모든 동네에 서로 돕는 따뜻함을 채우고자 합니다.
- 2026년 10월 기준, 멜버른 이웃 1,000명 넘게 PopOut에 가입했고, 출시 이후 올라온 물건은 2,000개가 넘습니다.
- Abbotsford
- Bacchus Marsh
- Berwick
- Brighton East
- Cannons Creek
- Christmas Hills
- Cranbourne
- Dewhurst
- Endeavour Hills
- Fraser Rise
- Hampton
- Humevale
- Kilsyth
- Long Forest
- Melton West
- Moorooduc
- Niddrie
- Pascoe Vale
- Ringwood
- Seville East
- St Kilda East
- Thornbury
- Vervale
- West Melbourne

</details>

<details><summary>/zh-cn</summary>

- M e l b o u r n e C B D 的大小事
- PopOut 是 PopOut Market 为墨尔本打造的邻里生活 App：和身边通过认证的邻居买卖二手好物，找到附近的店铺和优惠，还能随时向邻居提问——你用你的语言写，对方用他的语言读。
- 澳洲手机号 + 一次性定位核验完成认证。iOS 与 Android 免费下载。已覆盖墨尔本 574 个城区。
- 下载 App
- 看看附近的二手好物
- 和 身边的邻居 买卖二手好物
- 每一件商品都来自住在你附近的人，交易全部当面完成。可以按「免费送」或「$20 以内」筛选，也可以按分类慢慢逛。
- 全部 免费送 $20 以内
- USB first-race
- USB pair draft
- USB QA draft
- 说一次， 所有人 都能懂
- 你用你的语言发消息，对方用他的语言收到——翻译全自动。
- 🇨🇳 中文
- 这个桌子还在吗？
- 🇰🇷 한국어
- 이 테이블 아직 있나요?
- 拍张照，AI 帮你 搞定
- 拍照后 AI 自动生成标题、分类和描述，你只需填价格和状态。
- 🪑
- ✦ 标题
- Wooden Dining Table
- ✦ 分类
- Furniture
- ✦ 描述
- Solid oak dining table, seats 4–6. Minor surface scratches, great condition overall.
- 一次性上传整间房的照片——PopOut 会自动帮你拆成一条条商品草稿。
- 本地商铺，都在 地图 上
- 「地图」页签上标着墨尔本 CBD 的店铺，点开能看到地址、导航和照片。
- 截至2026年10月，店铺还不能在 App 地图上发优惠，地图上写的是「附近店铺的各种优惠正在准备中」。
- 截至2026年10月，墨尔本的店主还不能在 App 地图上认领自己的店、自己更新店铺信息，我们正在测试这个功能，上线期间免费。
- 邻里之间， 什么都能问
- 「发现」里的「社区」汇集了邻里生活的一切：本地优惠、关于你所在城区的提问、生活推荐，还有正在求购的邻居。PopOut 团队会在「邻里优惠」里持续更新 CBD 亚洲超市的特价。你用你的语言写，他们用自己的语言读。
- 本地优惠 邻居在附近店铺发现的打折好价。
- 提问与资讯 关于所在城区的提问，和这里正在发生的事。
- 本地生活 住在这里的人分享的推荐和生活经验。
- 求购 市集上还没有的东西，可以发帖求购。
- 其他 放不进上面四个分类的内容。
- 真实的邻居， 不是匿名账号
- 每个账号都要通过澳洲手机号验证和一次性定位核验：定位只用来确认你所在的城区，确认后立即丢弃，每 30 天重新核验一次。《PopOut Market 社区规则》以八种语言发布，不注册也能查看；任何内容都可以举报、限制，也都可以申诉。
- 澳洲手机号
- 一次性定位核验
- 每 30 天重新核验一次
- 遇到问题时
- 商品、帖子和消息都可以举报。
- 违反规则的内容会被限制。
- 被限制的人可以申诉一次。
- 已覆盖 墨尔本 574 个城区
- PopOut 的名字寓意着「走出家门，连结邻里」。通过这款小小的应用，我们希望打破大城市中的冷漠，让墨尔本的每一个社区都充满互助的温度。
- 截至2026年10月，已有超过 1,000 位墨尔本邻居加入 PopOut，上线以来挂出的物品超过 2,000 件。
- Abbotsford
- Bacchus Marsh
- Berwick
- Brighton East
- Cannons Creek
- Christmas Hills
- Cranbourne
- Dewhurst
- Endeavour Hills
- Fraser Rise
- Hampton
- Humevale
- Kilsyth
- Long Forest
- Melton West
- Moorooduc
- Niddrie
- Pascoe Vale
- Ringwood
- Seville East
- St Kilda East
- Thornbury
- Vervale
- West Melbourne

</details>

<details><summary>/zh-tw</summary>

- M e l b o u r n e C B D 正在發生的事
- PopOut 是 PopOut Market 專為墨爾本打造的社區生活 App。和附近經過驗證的鄰居買賣二手好物，找到附近的店家和優惠，還能向鄰居打聽任何事——各自用自己的語言就好。
- 以澳洲手機號碼與一次性位置確認完成驗證。iOS 與 Android 免費下載。已上線墨爾本 574 個區域。
- 下載 App
- 瀏覽附近的二手好物
- 和 附近的鄰居 買賣二手好物
- 每一則刊登都來自住在你附近的人，物品由雙方親手面交。可以用「免費贈送」或「$20 以下」快速篩選，也可以依分類瀏覽。
- 全部 免費贈送 $20 以下
- USB first-race
- USB pair draft
- USB QA draft
- 說一次， 所有人 都能懂
- 你用你的語言發訊息，對方用他的語言收到——翻譯全自動。
- 🇨🇳 中文
- 这个桌子还在吗？
- 🇰🇷 한국어
- 이 테이블 아직 있나요?
- 拍張照，AI 幫你 搞定
- 拍照後 AI 自動產生標題、分類和描述，你只需填價格和狀態。
- 🪑
- ✦ 標題
- Wooden Dining Table
- ✦ 分類
- Furniture
- ✦ 說明
- Solid oak dining table, seats 4–6. Minor surface scratches, great condition overall.
- 一次上傳整個房間的照片——PopOut 會自動整理成一則則刊登初稿。
- 在地店家，就在 地圖上
- 「地圖」分頁上標著墨爾本 CBD 的店家，點開就能看到地址、導航和照片。
- 截至2026年10月，店家還不能在 App 地圖上發布優惠，地圖上寫的是「附近店家的各種優惠準備中」。
- 截至2026年10月，墨爾本的店主還不能在 App 地圖上認領自己的店、自行更新店家資訊，我們正在測試這項功能，推出期間免費。
- 有問題， 儘管問鄰居
- 「探索」裡的「社區」就是鄰里生活的所在：在地優惠、社區大小事、私房推薦，還有正在徵求物品的鄰居。PopOut 團隊會在「鄰里優惠」持續更新 CBD 亞洲超市的特價。你用你的語言寫，他們用自己的語言讀。
- 在地優惠 鄰居在附近店家發現的優惠。
- 提問與消息 關於這一區的提問，以及正在發生的事。
- 在地生活 來自在地居民的推薦與生活訣竅。
- 徵求物品 徵求貼文——市集上還沒出現的東西。
- 其他 不屬於前面四個主題的內容。
- 真實的鄰居， 不是匿名帳號
- 每個帳號都需要通過澳洲手機號碼驗證，以及一次性的位置確認——僅用來確認你所在的城區，確認後隨即刪除，之後每 30 天再確認一次。PopOut Market 使用守則以八種語言公開，不需帳號也能閱讀；任何內容都可以檢舉、限制與申訴。
- 澳洲手機號碼
- 一次性位置確認
- 每 30 天重新確認
- 如果出了問題
- 任何刊登、貼文或訊息都可以檢舉。
- 違反守則的內容會被限制。
- 被限制的人可以申訴一次。
- 已在 墨爾本 574 個區域 上線
- PopOut 的名字寓意著「走出家門，連結鄰里」。透過這款小小的應用，我們希望打破大城市中的冷漠，讓墨爾本的每一個社區都充滿互助的溫度。
- 截至2026年10月，已有超過 1,000 位墨爾本鄰居加入 PopOut，上線以來刊登的物品超過 2,000 件。
- Abbotsford
- Bacchus Marsh
- Berwick
- Brighton East
- Cannons Creek
- Christmas Hills
- Cranbourne
- Dewhurst
- Endeavour Hills
- Fraser Rise
- Hampton
- Humevale
- Kilsyth
- Long Forest
- Melton West
- Moorooduc
- Niddrie
- Pascoe Vale
- Ringwood
- Seville East
- St Kilda East
- Thornbury
- Vervale
- West Melbourne

</details>

<details><summary>/ja</summary>

- M e l b o u r n e C B D で、いま起きていること
- PopOut は、PopOut Market がつくったメルボルンのご近所アプリです。認証済みの近所の人と中古品を売り買いしたり、近くのお店やお得な情報を見つけたり、ご近所さんに何でも聞いてみたり——しかも、それぞれが自分の言語で書けば伝わります。
- オーストラリアの携帯電話番号と一度きりの位置情報チェックで認証。iOS / Android で無料。メルボルンの574の地域で利用できます。
- アプリを入手
- 近くの中古品を見る
- すぐ近くのご近所さん と中古品を売り買い
- 出品しているのは、みんな近所に住んでいる人。受け渡しは直接手渡しです。「あげます」や「$20以下」で絞り込んだり、カテゴリから探したりできます。
- すべて あげます $20以下
- USB first-race
- USB pair draft
- USB QA draft
- 一度言えば、 みんな に伝わる
- あなたの言語で送ると、相手は自分の言語で受け取ります。翻訳は自動です。
- 🇨🇳 中文
- 这个桌子还在吗？
- 🇰🇷 한국어
- 이 테이블 아직 있나요?
- 写真を撮るだけ。あとはAIに おまかせ
- 写真を撮ると、AIがタイトル・カテゴリ・説明を自動生成。価格と状態だけ入力すればOK。
- 🪑
- ✦ タイトル
- Wooden Dining Table
- ✦ カテゴリ
- Furniture
- ✦ 説明
- Solid oak dining table, seats 4–6. Minor surface scratches, great condition overall.
- 部屋全体の写真をまとめて追加すれば、PopOut がそれぞれ別の下書きに振り分けます。
- 近くのお店が 地図 でわかる
- 「マップ」タブにはメルボルン CBD のお店が並んでいます。タップすると住所、道案内、写真が見られます。
- ご近所さんに なんでも 聞いてみよう
- 「見つける」の中の「ご近所」は、ご近所の暮らしが集まる場所。お買い得情報、エリアについての質問やお知らせ、暮らしの話題、そして「探しています」の投稿まで。PopOut チームは「ご近所のお得情報」に CBD のアジア食材店のお買い得情報を続けて投稿しています。あなたは自分の言語で書き、相手は自分の言語で読みます。
- お買い得情報 ご近所さんが近くのお店で見つけたお買い得。
- 質問・お知らせ エリアについての質問と、いま起きていること。
- 暮らしの話題 ここに住む人のおすすめと、日々の知恵。
- 探しています まだ出品されていないものを探すときの投稿。
- その他 ほかの4つに当てはまらないもの。
- 匿名アカウントではなく 、本物のご近所さん
- アカウントはすべて、オーストラリアの携帯電話番号と、お住まいのサバーブを確認したらすぐに破棄される一度きりの位置情報チェックで認証され、30日ごとに再確認されます。PopOut Market のルールは8言語で公開されていてアカウントがなくても読め、気になることはいつでも通報でき、出品の制限や異議申し立ての仕組みも整っています。
- オーストラリアの携帯電話番号
- 一度きりの位置情報チェック
- 30日ごとに再確認
- 何かあったときは
- 出品・投稿・メッセージ、どれでも通報できます。
- ルールに反したものは制限されます。
- 制限された人は、一度だけ異議を申し立てられます。
- メルボルンの 574 の地域 に広がっています
- PopOutは「外に出て、近所とつながる」という意味を込めています。この小さなアプリで、大都市の冷たさを和らげ、メルボルンのあらゆる地域に助け合いの温かさを広げたいと考えています。
- 2026年10月時点で、PopOut に参加したメルボルンのご近所さんは 1,000 人を超え、リリース以来出品された品物は 2,000 点を超えています。
- Abbotsford
- Bacchus Marsh
- Berwick
- Brighton East
- Cannons Creek
- Christmas Hills
- Cranbourne
- Dewhurst
- Endeavour Hills
- Fraser Rise
- Hampton
- Humevale
- Kilsyth
- Long Forest
- Melton West
- Moorooduc
- Niddrie
- Pascoe Vale
- Ringwood
- Seville East
- St Kilda East
- Thornbury
- Vervale
- West Melbourne

</details>

<details><summary>/vi</summary>

- Mọi chuyện ở M e l b o u r n e C B D
- PopOut là ứng dụng khu phố dành cho Melbourne do PopOut Market phát triển. Mua bán đồ cũ với hàng xóm đã xác minh quanh đây, tìm cửa hàng và ưu đãi quanh đây, và hỏi hàng xóm bất cứ điều gì — mỗi người cứ viết bằng ngôn ngữ của mình.
- Xác minh bằng số điện thoại di động Úc và một lần kiểm tra vị trí duy nhất. Miễn phí trên iOS và Android. Đã có mặt tại 574 khu vực ở Melbourne.
- Tải ứng dụng
- Xem đồ cũ gần bạn
- Mua bán đồ cũ cùng hàng xóm quanh đây
- Mỗi tin đăng đều đến từ một người sống gần bạn, và món đồ được trao tận tay. Lọc theo Cho tặng hoặc Dưới $20, hoặc xem theo danh mục.
- Tất cả Cho tặng Dưới $20
- USB first-race
- USB pair draft
- USB QA draft
- Nói một lần, ai cũng hiểu
- Bạn gửi bằng ngôn ngữ của bạn, đối phương nhận bằng ngôn ngữ của họ — dịch tự động.
- 🇨🇳 中文
- 这个桌子还在吗？
- 🇰🇷 한국어
- 이 테이블 아직 있나요?
- Chụp ảnh. AI lo phần còn lại
- Chụp ảnh, AI tự tạo tiêu đề, danh mục và mô tả — bạn chỉ cần nhập giá.
- 🪑
- ✦ Tiêu đề
- Wooden Dining Table
- ✦ Danh mục
- Furniture
- ✦ Mô tả
- Solid oak dining table, seats 4–6. Minor surface scratches, great condition overall.
- Tải ảnh cả căn phòng lên một lượt — PopOut tự tách thành từng tin đăng nháp riêng.
- Cửa hàng địa phương ngay trên bản đồ
- Tab Bản đồ ghim các cửa hàng ở Melbourne CBD. Chạm vào một cửa hàng để xem địa chỉ, chỉ đường và ảnh.
- Hỏi hàng xóm bất cứ điều gì
- Mục Cộng đồng trong Khám phá là nơi đời sống khu phố diễn ra: ưu đãi địa phương, câu hỏi về khu bạn ở, gợi ý hay ho và cả những người đang cần mua. Đội ngũ PopOut thường xuyên đăng ưu đãi của các tiệm tạp hóa châu Á ở CBD trong mục Ưu đãi khu phố. Bạn viết bằng ngôn ngữ của mình, họ đọc bằng ngôn ngữ của họ.
- Ưu đãi địa phương Những gì hàng xóm thấy đang giảm giá ở tiệm gần nhà.
- Hỏi đáp & Tin tức Câu hỏi về khu bạn ở, và những gì đang diễn ra ở đó.
- Đời sống khu phố Gợi ý và kinh nghiệm hằng ngày từ người sống ở đây.
- Cần mua Tin cần mua, khi món đồ chưa có trên chợ.
- Khác Những gì không thuộc bốn mục còn lại.
- Hàng xóm thật, không phải tài khoản ẩn danh
- Mọi tài khoản đều được xác minh bằng số điện thoại di động Úc và một lần kiểm tra vị trí duy nhất — chỉ để xác nhận khu vực (suburb) của bạn rồi xóa ngay, và được kiểm tra lại mỗi 30 ngày. Quy tắc PopOut Market được công bố bằng tám ngôn ngữ, ai cũng đọc được mà không cần tài khoản; mọi nội dung đều có thể được báo cáo, hạn chế và khiếu nại.
- Số điện thoại di động Úc
- Một lần kiểm tra vị trí duy nhất
- Kiểm tra lại mỗi 30 ngày
- Nếu có điều gì không ổn
- Báo cáo tin đăng, bài viết hay tin nhắn.
- Nội dung vi phạm quy tắc sẽ bị hạn chế.
- Người bị hạn chế được khiếu nại một lần.
- Đã có mặt tại 574 khu vực ở Melbourne
- PopOut có nghĩa là "bước ra ngoài, kết nối với hàng xóm". Qua ứng dụng nhỏ này, chúng tôi hy vọng xóa tan sự lạnh lẽo của đô thị và lấp đầy mỗi khu phố Melbourne bằng sự giúp đỡ lẫn nhau.
- Tính đến tháng 10/2026, đã có hơn 1.000 hàng xóm ở Melbourne tham gia PopOut, và hơn 2.000 món đồ đã được đăng kể từ khi ra mắt.
- Abbotsford
- Bacchus Marsh
- Berwick
- Brighton East
- Cannons Creek
- Christmas Hills
- Cranbourne
- Dewhurst
- Endeavour Hills
- Fraser Rise
- Hampton
- Humevale
- Kilsyth
- Long Forest
- Melton West
- Moorooduc
- Niddrie
- Pascoe Vale
- Ringwood
- Seville East
- St Kilda East
- Thornbury
- Vervale
- West Melbourne

</details>

<details><summary>/fr</summary>

- Tout ce qui se passe à M e l b o u r n e C B D
- PopOut, c'est l'appli de quartier de Melbourne, créée par PopOut Market. Achetez et vendez d'occasion avec des voisins vérifiés près de chez vous, trouvez les commerces et les bons plans du coin, et posez toutes vos questions à vos voisins — chacun écrivant dans sa propre langue.
- Vérification par numéro de mobile australien et contrôle de localisation ponctuel. Gratuit sur iOS et Android. Disponible dans 574 quartiers de Melbourne.
- Télécharger l'appli
- Voir les articles d'occasion près de chez vous
- Achetez et vendez d'occasion entre voisins
- Chaque annonce vient de quelqu'un qui habite près de chez vous, et la remise se fait en main propre. Filtrez par « À donner » ou « Moins de 20 $ », ou parcourez par catégorie.
- Tout À donner Moins de 20 $
- USB first-race
- USB pair draft
- USB QA draft
- Dites-le une fois. Tout le monde comprend
- Envoyez dans votre langue, l'autre reçoit dans la sienne — traduction instantanée.
- 🇨🇳 中文
- 这个桌子还在吗？
- 🇰🇷 한국어
- 이 테이블 아직 있나요?
- Prenez une photo. L'IA fait le reste
- Photographiez l'objet et l'IA génère titre, catégorie et description — vous n'avez qu'à fixer le prix.
- 🪑
- ✦ Titre
- Wooden Dining Table
- ✦ Catégorie
- Furniture
- ✦ Description
- Solid oak dining table, seats 4–6. Minor surface scratches, great condition overall.
- Ajoutez d'un coup les photos de toute une pièce — PopOut les répartit en brouillons distincts.
- Les commerces du quartier, sur la carte
- L'onglet Carte situe les commerces du CBD de Melbourne : touchez-en un pour voir son adresse, l'itinéraire et une photo.
- Demandez tout ce que vous voulez à vos voisins
- La rubrique Quartier, dans Découvrir, c'est là que se passe la vie du quartier : bons plans, questions sur votre secteur, recommandations et objets recherchés. L'équipe PopOut y publie régulièrement les promos des épiceries asiatiques du CBD, dans Bons plans du quartier. Écrivez dans votre langue, chacun vous lit dans la sienne.
- Bons plans Les promos repérées par des voisins dans les commerces du coin.
- Questions & actus Des questions sur le quartier, et ce qui s'y passe.
- Vie du quartier Recommandations et astuces du quotidien, par ceux qui vivent ici.
- Je recherche Ce que l'on cherche, quand ce n'est pas encore en vente.
- Autre Tout ce qui n'entre pas dans les quatre autres.
- De vrais voisins, pas des comptes anonymes
- Chaque compte est vérifié par un numéro de mobile australien et un contrôle de localisation ponctuel : il confirme votre quartier, puis la position est supprimée ; le contrôle est renouvelé tous les 30 jours. Les Règles de PopOut Market sont publiées en huit langues et consultables sans compte, et tout peut être signalé, restreint, puis contesté.
- Numéro de mobile australien
- Contrôle de localisation ponctuel
- Renouvelé tous les 30 jours
- En cas de problème
- Signalez toute annonce, publication ou message.
- Ce qui enfreint les Règles est restreint.
- La personne restreinte peut contester, une fois.
- Déjà présent dans 574 quartiers de Melbourne
- PopOut signifie « sortez, connectez‑vous avec vos voisins ». Avec cette petite appli, nous voulons briser la froideur des grandes villes et remplir chaque quartier de Melbourne d’entraide.
- En octobre 2026, plus de 1 000 voisins de Melbourne avaient déjà rejoint PopOut, et plus de 2 000 objets y avaient été publiés depuis son lancement.
- Abbotsford
- Bacchus Marsh
- Berwick
- Brighton East
- Cannons Creek
- Christmas Hills
- Cranbourne
- Dewhurst
- Endeavour Hills
- Fraser Rise
- Hampton
- Humevale
- Kilsyth
- Long Forest
- Melton West
- Moorooduc
- Niddrie
- Pascoe Vale
- Ringwood
- Seville East
- St Kilda East
- Thornbury
- Vervale
- West Melbourne

</details>

<details><summary>/es</summary>

- Todo lo que pasa en M e l b o u r n e C B D
- PopOut es la app de barrio de Melbourne, creada por PopOut Market. Compra y vende de segunda mano con vecinos verificados cerca de ti, encuentra tiendas y ofertas del barrio y pregunta a tus vecinos lo que quieras — cada uno escribiendo en su propio idioma.
- Verificación con número de móvil australiano y una única comprobación de ubicación. Gratis en iOS y Android. Ya disponible en 574 barrios de Melbourne.
- Descargar la app
- Ver artículos de segunda mano cerca de ti
- Compra y vende de segunda mano con vecinos cerca de ti
- Cada anuncio es de alguien que vive cerca y la entrega es siempre en persona. Filtra por Regalo o Menos de $20, o explora por categoría.
- Todos Regalo Menos de $20
- USB first-race
- USB pair draft
- USB QA draft
- Dilo una vez. Todos entienden
- Envía en tu idioma, el otro lo recibe en el suyo — traducción instantánea.
- 🇨🇳 中文
- 这个桌子还在吗？
- 🇰🇷 한국어
- 이 테이블 아직 있나요?
- Haz una foto. La IA hace el resto
- Toma una foto y la IA genera título, categoría y descripción — tú solo pones el precio.
- 🪑
- ✦ Título
- Wooden Dining Table
- ✦ Categoría
- Furniture
- ✦ Descripción
- Solid oak dining table, seats 4–6. Minor surface scratches, great condition overall.
- Añade de una vez las fotos de toda una habitación — PopOut las separa en borradores distintos.
- Las tiendas del barrio, en el mapa
- La pestaña Mapa marca las tiendas del CBD de Melbourne: toca una para ver su dirección, cómo llegar y una foto.
- Pregunta a tus vecinos lo que quieras
- La sección Barrio, dentro de Descubrir, es donde ocurre la vida del barrio: ofertas locales, preguntas sobre tu zona, recomendaciones y gente que busca comprar. El equipo de PopOut publica con frecuencia las ofertas de los supermercados asiáticos del CBD en Ofertas del barrio. Tú escribes en tu idioma y ellos lo leen en el suyo.
- Ofertas locales Lo que los vecinos encuentran en oferta en tiendas cercanas.
- Preguntas y noticias Preguntas sobre la zona y lo que pasa en ella.
- Vida local Recomendaciones y consejos del día a día de quien vive aquí.
- Busco comprar Lo que alguien busca y aún no está en el Mercado.
- Otros Todo lo que no encaja en los otros cuatro.
- Vecinos de verdad, no cuentas anónimas
- Cada cuenta se verifica con un número de móvil australiano y una única comprobación de ubicación que confirma tu barrio y después se descarta, y se repite cada 30 días. Las Normas de PopOut Market están publicadas en ocho idiomas y se pueden leer sin tener cuenta; todo se puede denunciar, restringir y apelar.
- Número de móvil australiano
- Una única comprobación de ubicación
- Se repite cada 30 días
- Si algo va mal
- Denuncia cualquier anuncio, publicación o mensaje.
- Lo que incumple las normas se restringe.
- La persona restringida puede apelar una vez.
- Ya disponible en 574 barrios de Melbourne
- PopOut significa «sal fuera, conecta con tus vecinos». Con esta pequeña app queremos romper la indiferencia de la gran ciudad y llenar cada barrio de Melbourne con la calidez de la ayuda mutua.
- Hasta octubre de 2026, más de 1000 vecinos de Melbourne se han unido a PopOut y se han publicado más de 2000 artículos desde su lanzamiento.
- Abbotsford
- Bacchus Marsh
- Berwick
- Brighton East
- Cannons Creek
- Christmas Hills
- Cranbourne
- Dewhurst
- Endeavour Hills
- Fraser Rise
- Hampton
- Humevale
- Kilsyth
- Long Forest
- Melton West
- Moorooduc
- Niddrie
- Pascoe Vale
- Ringwood
- Seville East
- St Kilda East
- Thornbury
- Vervale
- West Melbourne

</details>

The suburb in the former H1 also rotated through Melbourne CBD, Southbank, Docklands, Carlton, Fitzroy, North Melbourne, East Melbourne, West Melbourne, Parkville and South Yarra. The shop directory did not return shop names or street addresses in this preview. On a populated directory the old shop wall also displayed those two fields for each shop.

**Additional rotating demo copy**

- 这个桌子还在吗？
- 이 테이블 아직 있나요?
- Bàn này còn không?
- Is this table still available?
- このテーブルまだありますか？
- Cette table est-elle encore disponible ?
- ¿Esta mesa sigue disponible?
- 这张桌子还在吗？
- 這張桌子還在嗎？
- ¿Sigue disponible esta mesa?
- Cette table est-elle disponible ?
- Wooden Dining Table
- Furniture
- Solid oak dining table, seats 4–6. Minor surface scratches, great condition overall.
- Mountain Bike — 21 Speed
- Sports & Outdoors
- Shimano gears, front suspension fork. Tires recently replaced. Perfect for weekend rides.
- iPhone 14 Pro — 128 GB
- Electronics
- Space Black, battery health 91%. Includes original box and charger. Screen in perfect condition.
- Acoustic Guitar — Yamaha F310
- Musical Instruments
- Spruce top, meranti back and sides. Lightly used with a soft case. Sounds warm and full.
- Translation-demo language labels: English, 中文, 繁體中文, 한국어, 日本語, Tiếng Việt, Français, Español.

## Korean and Chinese copy

### ko

| Field | Copy |
|---|---|
| heroStart | 중고거래도 |
| heroMiddle | 방 구하기도 |
| heroAccent | 우리 동네에서 |
| secondhand | 중고거래 |
| roomNav | 쉐어 |
| roomTitle | 쉐어 & 렌트 |
| download | 무료 다운로드 |
| cities | 멜버른 · 시드니 · 브리즈번 |
| secondPoints | 여기 있는 사람들, 다 진짜 동네 이웃이에요<br>집을 나서기 전에 약속을 잘 지키는 이웃인지 확인해요<br>이웃들이 어떤 물건을 내놨는지 구경해요 |
| roomPoints | 인사 한마디에 돈 낼 필요 없어요<br>끝없이 스크롤하지 말고 내 방을 금방 찾아요<br>진짜 동네 이웃끼리, 보증금은 내 손에 |
| trustStart | 어떤 이웃인지 알아봐요, |
| trustAccent | 만나기 전에 |
| trustBody | PopOut에선 누구나 Trust Meter가 있어요. 약속을 지키면 점수가 올라가고, 잠수 타면 다른 이웃들도 알 수 있어요. |
| nick | 노쇼하는 닉 |
| captions | 약속에 안 나왔어요<br>제시간에 만나고 기분 좋게 거래해요<br>약속을 한 번도 어긴 적 없어요 |
| close | 약속을 지키는 사람들을 위해 만들었어요. |
| closeSub | 아이폰과 안드로이드에서 무료예요. |
| explore | 둘러보기 |
| phoneTabs | 중고거래<br>쉐어<br>동네생활 |
| items | 이케아 책상 의자<br>43인치 4K TV<br>몬스테라<br>시티 자전거 |
| justListed | 방금 올라옴 |
| privateRoom | 개인실 |
| roomDates | 12월 15일부터<br>바로 입주 가능 |
| week | /주 |
| meetup | 약속 확정 |
| meetupTime | 토요일 오후 2시 · Carlton |
| nearby | 근처에 새 방이 나왔어요 |
| free | 무료 |

### zh-Hans

| Field | Copy |
|---|---|
| heroStart | 淘二手， |
| heroMiddle | 找合租， |
| heroAccent | 就在你附近 |
| secondhand | 二手交易 |
| roomNav | 合租 |
| roomTitle | 合租和整租 |
| download | 免费下载 |
| cities | 墨尔本 · 悉尼 · 布里斯班 |
| secondPoints | 这里的人，真的都住在附近<br>出门前，先看看对方守不守约<br>逛逛邻居最近在转让什么 |
| roomPoints | 打个招呼，不花一分钱<br>不用刷个没完，几秒就能找到合适的房间<br>只和本地人聊，押金自己掌握 |
| trustStart | 先了解对方， |
| trustAccent | 再约见面 |
| trustBody | 在 PopOut，每个人都有 Trust Meter。守约就涨分，放人鸽子，大家也都看得见。 |
| nick | 爱放鸽子的 Nick |
| captions | 放过别人鸽子<br>准时赴约，交易顺利<br>一次都没爽过约 |
| close | 为说到做到的人而设计。 |
| closeSub | iPhone 和安卓都能免费用。 |
| explore | 逛一逛 |
| phoneTabs | 二手交易<br>合租<br>社区 |
| items | 宜家书桌椅<br>43 英寸 4K 电视<br>龟背竹<br>城市自行车 |
| justListed | 刚刚发布 |
| privateRoom | 独立卧室 |
| roomDates | 12月15日起<br>可立即入住 |
| week | /周 |
| meetup | 见面约好了 |
| meetupTime | 周六下午 2 点 · Carlton |
| nearby | 附近有新房间 |
| free | 免费 |

### zh-Hant

| Field | Copy |
|---|---|
| heroStart | 逛二手、 |
| heroMiddle | 找合租， |
| heroAccent | 就在你附近 |
| secondhand | 二手交易 |
| roomNav | 合租 |
| roomTitle | 合租與整租 |
| download | 免費下載 |
| cities | 墨爾本 · 雪梨 · 布里斯本 |
| secondPoints | 這裡的人，真的都住在附近<br>出門前，先看看對方守不守約<br>逛逛鄰居最近想轉手什麼 |
| roomPoints | 打聲招呼，不用花錢<br>別再一直滑，幾秒就能找到適合的房間<br>只跟在地人聊，押金自己掌握 |
| trustStart | 先認識對方， |
| trustAccent | 再約見面 |
| trustBody | 在 PopOut，每個人都有 Trust Meter。守約就加分，放人鴿子，大家也都看得到。 |
| nick | 愛放鴿子的 Nick |
| captions | 曾經放人鴿子<br>準時赴約，交易順利<br>從沒爽約過 |
| close | 為說到做到的人而設計。 |
| closeSub | iPhone 和 Android 都能免費用。 |
| explore | 逛一逛 |
| phoneTabs | 二手交易<br>合租<br>社區 |
| items | IKEA 書桌椅<br>43 吋 4K 電視<br>龜背芋<br>城市單車 |
| justListed | 剛剛刊登 |
| privateRoom | 獨立房間 |
| roomDates | 12 月 15 日起<br>可立即入住 |
| week | /週 |
| meetup | 見面約好了 |
| meetupTime | 週六下午 2 點 · Carlton |
| nearby | 附近有新房間 |
| free | 免費 |

## Data and product evidence

- The market reads the existing public server feed. The room tiles use the three mockup examples: Brunswick $285/wk, Carlton $320/wk and Footscray $560/wk. The existing public housing share reader resolves an individual shared listing by ID. The website has no public housing feed reader.
- The app reference implements room share and rent, Trust Meter, and Melbourne, Sydney and Brisbane browsing. Its multi-city plan records Sydney and Brisbane activation on staging. Production activation and store release status were not independently verified. The visible positioning follows the owner’s supplied copy. The app permission strings use PopOut, while the production app config still names the binary PopOut Market.

## Stale copy elsewhere

- About still describes trading in Melbourne and renders the Housing announcement from `lib/upcoming.ts`.
- The FAQ still frames community, marketplace and move-out examples around Melbourne.
- Protected page titles, metadata and structured data continue to use PopOut Market and Melbourne-specific positioning. The About structured-data name also uses PopOut Market.

## Visual review and verification

The reference uses illustrative market inventory and a placeholder footer. The captures use the public staging feed, full existing footer, the required browse link and the approved Explore links. Two staging listing photos were unavailable and use a neutral image placeholder. The responsive hero has manual state controls on both sizes. Chrome verified timed and reduced-motion behaviour, language-picker access, links from the FAQ, desktop store selection, and one-tap routing for iPhone, iPad desktop mode and Android.

Lint passed with four existing image warnings on the download page. TypeScript, claims and app links passed. The webpack production build passed, including the postbuild check. The default Turbopack build was blocked on both baseline and redesign when its CSS worker tried to bind a port.
