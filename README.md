# MATMI

Responsive Expo Router web MVP that reads restaurant menus (live camera or photo) and explains **60 dishes** from the five participating food cultures — Korea, Vietnam, Thailand, Indonesia and Hungary, 12 each. Five of them (Tteokbokki, Phở, Pad Thai, Nasi Goreng, Lángos) also have real 3D scans.

The welcome screen uses the latest supplied MATMI logo at `public/brand/matmi-logo.webp`. `MatmiLogo` preserves its aspect ratio and falls back to MATMI text if the image cannot load. The existing browser storage key keeps prior local profiles after the rename.

## Run and validate

```sh
npm ci
npm run web
npm run typecheck
npm run test:logic
npm run export:web
npm run preview:web
```

Open the local URL shown by Expo. On Home, **Scan a menu** opens the in-app live camera scanner. It requests the rear camera through `getUserMedia`, samples the central guide region at most once per completed OCR job, and places one active 3D model above confirmed menu text. Tapping the active model or label opens Food Lens. Camera tracks and the live OCR worker stop when the scanner loses focus. If camera access fails, **Upload menu photo** and **Take a photo instead** use the existing file picker path. Photo selection shows a preview and **Analyze image** continues through the existing four-language still-image OCR and results screens. Image selection is limited to valid, loadable images under 15 MB.

## Sample menu demo

`/scanner?mode=demo` (also **Try a sample menu** on Welcome and the sample-menu card on Home) replaces the camera with a printed street-food menu. `src/components/SampleMenuScan.tsx` reads it line by line with the same `detectSupportedFoods` recognizer the OCR path uses, so the five dishes on it get Taste Match badges and the unsupported House Lemonade line stays unmatched. Tapping a dish opens Food Lens. No camera permission, network OCR, or upload is involved.

## UI refresh and backup

The UI follows the Figma section “MATMI · UI v5 · Clean”: MATMI blue + lime on a light canvas with no outlines. Depth comes from fills and soft blue-tinted shadows, headlines and big numbers are Regular weight, and each screen has one main action — a black pill with a lime arrow (`PrimaryButton`) or the bottom `ActionBar`. Dishes sit in round “liquid” frames (`liquidFor` in `src/theme.ts`), numbers sit on solid blue or lilac blocks, and every dish keeps its “≈ something you know” sticker (`src/data/catalog/familiar.ts`). The hero mark is the ramen-bowl emblem cropped from the MATMI logo (`LogoEmblem` in `src/components/MatmiLogo.tsx`). Tokens are in `src/theme.ts`; shared controls (`LogoBadge`, `ActionBar`, `LimeArrowButton`, `Sticker`, `CountryPlate`) in `src/components/UI.tsx`.

The previous UI is preserved:

- git tag `matmi-ui-v0-backup` and branch `legacy-ui` (commit `5b2e6d2`) — the original UI
- git tag `matmi-ui-v1-backup` (commit `d4b7721`) — the v1 cream refresh with 60-dish OCR, before the v3 redesign
- git tag `matmi-ui-v3-backup` (commit `3e51ee7`) — the v3 “Explorer × MATMI” blue/ink-outline UI with the responsive shell, before v5
- a frozen static copy at <https://matmi-legacy.vercel.app> (Vercel project `matmi-legacy`, built from that tag)

To roll production back, either promote the old deployment in Vercel (**matmi → Deployments → the 2026-10-01 production deployment → Promote**), or restore the code: `git revert --no-edit <refresh-merge-commit>` (or `git checkout matmi-ui-v0-backup -- . && git commit`) and push to `master`.

## OCR and recognition

`src/services/ocr/ocrService.ts` defines the OCR interface and a Tesseract.js browser adapter. It runs OCR on the user's device, using English, Vietnamese, Korean, and Thai language data. The library downloads its worker, WebAssembly core, and language data over HTTPS on first use, so first scans can take longer and scanning requires a network connection unless those assets are later self-hosted. OCR failure or timeout shows a retryable error; no sample text is substituted.

The live scanner uses a separate persistent English Tesseract worker with sparse-text page segmentation and block output. `src/features/liveScanner.ts` maps OCR boxes from a bounded canvas ROI through the video `object-fit: cover` crop into the visible viewport. Supported foods are confirmed at high confidence or after two scans, held for 1.6 seconds after a temporary miss, and only one confirmed food model is mounted at a time. The normal still-photo OCR worker remains unchanged. Add `?ocrDebug=1` to the scanner URL in a development build to see timing, raw text, confidence, detections, boxes, and worker state; this panel is disabled in production.

`src/features/prepareMenuImage.ts` leaves ordinary images untouched. Photos over 3200 pixels on their longest side or 9 megapixels are drawn to a canvas at no more than those limits and encoded as high-quality JPEG before OCR. A browser canvas failure falls back to the original image. This cap reduced a 6000×4000 test menu to 3200×2133 while still detecting Lángos; real phone photos need further testing.

### Dish catalog

`src/data/catalog/<country>.ts` holds the 60 dishes (taste/texture tags, ingredients, cautions, 0–10 sensory profile, common allergens, comparisons for Korean diners). Descriptions are general references; restaurant recipes must be confirmed with the restaurant. `src/data/catalog/aliases.generated.ts` adds ~530 menu spellings per dish in Latin, Hangul and Thai script, pulled from Wikidata (CC0) by `node scripts/build-aliases.cjs`; names that are generic or belong to another dish are excluded in that script. `tests/logic.cjs` fails if any alias points at two dishes.

### Recognition

`src/features/recognition.ts` folds case, accents (incl. Vietnamese đ), punctuation, Thai sara-am splits and digit/letter confusions inside words (`PH0` → `pho`). Latin names match on word windows with typo tolerance — none for names under 6 letters, one edit for 6–9, two for 10+ — so `Pad Tai`, `Bibimbab`, `Nasi Gorang` and `PADTHAI` still match while `Burger` or `Hurka` do not. Korean and Thai names match inside the line, since those menus often omit spaces (`비빔밥9,000원`). The live scanner uses the same matcher on OCR words, so each dish gets the box of exactly the words that named it; typo matches carry lower confidence and need a second sighting.

### OCR clean-up

`src/features/ocrPreprocess.ts` runs on raw pixels before Tesseract: grayscale, 1–99th percentile contrast stretch, automatic inversion of light-on-dark boards, and optional Bradley–Roth adaptive thresholding for uneven lighting. Photo OCR reads two cleaned copies (contrast, adaptive) and merges the text; the live scanner uses the cheaper contrast pass. The live scanner also lets the visitor add Korean or Thai to the camera's English OCR (ABC / 한글 / ไทย), since each extra script slows every frame.

### Benchmark

`scripts/generate-menu-fixtures.ps1` (Windows) draws 12 menus in `tests/fixtures/menus`: Latin, Hangul, Vietnamese and Thai script, an unevenly lit photo, a chalkboard, small print, a typo menu and a non-food menu. `node scripts/benchmark-menus.cjs` runs the four-language Tesseract worker on them and writes `tests/ocr-benchmark.json`. Result on 2026-11-30 (45 dishes on the menus):

| Setup | Found | Wrong dishes |
|---|---|---|
| Before (5-dish catalog, exact match) | 4/45 (9%) | 0 |
| 60 dishes, exact match | 39/45 (87%) | 0 |
| 60 dishes, typo-tolerant match | 44/45 (98%) | 0 |
| + adaptive threshold / two-pass photo OCR | 45/45 (100%) | 0 |

These are synthetic menus; real phone photos still need device testing.

`src/features/tasteMatch.ts` calculates deterministic scores: base 56, +8 for each preferred ingredient/taste/texture/trait match, −28 for each matching avoid signal, clamped to 0–100. The result includes reasons and warnings. Profile edits change scores immediately. `src/store/ProfileContext.tsx` persists the taste profile, onboarding completion, saved dishes, tried food IDs, and successful review IDs through AsyncStorage on web (browser local storage). Photos, OCR text, and scan results stay in memory only and disappear on refresh.

## Test fixtures

`tests/fixtures/` contains generated PNG menus for cases A–D, an all-five development menu, and a large-image sizing fixture. Regenerate on Windows with `Get-Content -Raw scripts/generate-fixtures.ps1 | Invoke-Expression`. `npm run test:logic` checks recognition, deterministic scoring, image size limits, model paths, live detection stability, cover-crop coordinate mapping, and Community Lens validation/aggregation. `node scripts/benchmark-live-ocr.cjs` runs both workers on the five menu fixtures and asserts exact supported-food detections with OCR word boxes. Local English sparse-text OCR averaged 130 ms per fixture versus 207 ms for the four-language worker in one run; real camera latency and OCR quality need device testing.

## Community Lens

Food Lens now shows anonymous experiences for the selected dish and the profile's culture. The review form accepts a short cultural comparison and description plus three 0–10 ratings. At least one meaningful text response is required; no account, name, or contact information is requested. The browser does not store community reviews locally. After a successful submission, returning to Food Lens reloads the community data. A failed submission keeps the form values for retry.

My MATMI stores the returned IDs of successful submissions on this browser/device. Its Reviews tab fetches only those IDs, and a successful review also marks the dish tried. Older anonymous reviews cannot be attributed to this device; no cross-device sync is available without accounts. Saved and Tried remain independent.

In the existing MATMI Supabase project, open **SQL Editor**, paste the full contents of `supabase/migrations/20261001000000_community_lens.sql`, and run it once. Copy `.env.example` to ignored `.env.local` and set the project's public URL and anonymous/publishable key. The client uses `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`. In **Vercel → MATMI project → Settings → Environment Variables**, set those same two public values for Production, then redeploy the existing project. The web export clears Metro's cache so newly set values are included in the bundle. Never use a service-role/secret key in a public environment variable. The table enables RLS, grants anonymous SELECT and INSERT on review input columns only, restricts reviews to catalog-style dish ids, the five cultures and valid scores/text (run `supabase/migrations/20261130000000_expand_food_catalog.sql` once after the first migration so reviews work for all 60 dishes), and does not grant anonymous UPDATE or DELETE. The database generates review IDs and timestamps. Anonymous posting can still attract spam; a public launch would need additional server-side rate limiting/moderation.

`supabase/seed.sql` is optional **invented demo data**, currently five Korean Lángos examples. Apply it manually only in a demo project. The UI labels demo examples explicitly. Once a real review exists for a dish/culture, real reviews alone are used for the displayed count, averages, and quotes. Missing configuration or backend errors show an unavailable state without affecting Food Lens. Browser-only checks are not proof that Supabase or Vercel production credentials are configured; verify a real anonymous INSERT and SELECT against the deployed project before claiming end-to-end production readiness.

## Deployment

The project exports a single-page app to `dist`. `vercel.json` sets the build command, output directory, deep-link rewrite, and model MIME headers. Expo copies files from `public/` into `dist/`. Import a committed repository into Vercel, or from a linked Vercel project run `npx vercel --prod`. Community Lens requires the two public Supabase environment variables above; the original scanner and Food Lens still run if they are absent. Serve over HTTPS for mobile camera capture and WebXR. The site has no localhost dependency after export; OCR currently depends on the public Tesseract.js CDNs. A local static preview verified direct route refresh at `/food/langos`, browser storage, image upload, OCR, and missing-model behavior; the Community Lens route and backend need deployment validation.

Use the Hexagon Vercel team and `matmi` as the project name when importing <https://github.com/yebum/matmi> at <https://vercel.com/new?teamSlug=hexagon>. The web export adds MATMI description and social title tags to `dist/index.html` after Expo's single-page export.

## 3D and AR assets

Place real food assets at `public/models/<food-id>.glb` and, for iOS AR, `public/models/<food-id>.usdz`. The five IDs are `tteokbokki`, `pho`, `pad-thai`, `nasi-goreng`, and `langos`. `SupportedFood.model3d` and `model3dIOS` can override these paths. After adding files, rebuild and redeploy. The detail page reads the first bytes of each candidate to distinguish real GLB/USDZ files from the SPA's HTML fallback for missing paths. Only then does it load the separate `<model-viewer>` bundle. The viewer supports drag rotation, zoom, loading/error states, and a device-gated AR button. Android uses WebXR or Scene Viewer; iOS Quick Look is offered only when a USDZ asset exists. Unsupported devices retain 3D and show an AR fallback message.

Five real GLB food assets are included at the conventional paths. They were optimized from the supplied ~40 MB scans with glTF-Transform (`optimize --compress quantize --simplify-ratio 0.15 --texture-compress webp --texture-size 2048`), bringing each to 4–7 MB with no visible change at preview size; the originals remain at tag `matmi-ui-v0-backup`. Transparent renders of each dish live in `public/dishes/<food-id>.webp` and are used for cards and as the Food Lens poster while the 3D model loads. Lángos is the first intended AR test target. No USDZ assets are included, so iOS Quick Look is not available yet. AR still requires validation on a suitable physical device; native Expo rendering is outside this web MVP, and menu image input is intentionally web-specific.

## Physical mobile release check

On an HTTPS Vercel preview, test iPhone Safari and Android Chrome: tap **Scan a menu**, grant rear-camera access, point at a clear LÁNGOS menu line, wait for its anchored 3D overlay, tap through to Food Lens, and check that the camera stops on navigation. Also test denial and the photo-upload fallback, profile persistence, rotation and zoom on Food Lens, and device-gated AR. No physical phone or production HTTPS validation has occurred yet.
