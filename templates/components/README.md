# Google reviews component

Use from any toolkit (trades, food, salon, local) on an explicit customer request. Nothing is inserted into existing sites by default. Never fetch, invent, or rewrite reviews; obtain business-approved reviewer names, ratings, text, Google profile URL and leave-review URL. Selected reviews are not an aggregate rating or a live feed.

Prepare a JSON reference file inside `.work/` from the approved facts:

```json
{"profileUrl":"https://g.page/PROFILE","reviewUrl":"https://g.page/PROFILE/review","reviews":[{"name":"APPROVED NAME","rating":5,"text":"APPROVED TEXT"}]}
```

Run `node agent/render-reviews.mjs .work/approved-reviews.json`. It prints a self-contained style block and section. Insert that output inside the selected site's main content, typically before contact. Keep just one copy, replacing the existing review section when updating. Do not insert the sample above. Only the requested site's HTML changes; do not edit this shared component during a customer request.

The renderer mirrors the portal's `src/lib/google-reviews.ts`; the stylesheet mirrors `public/widgets/google-reviews.css`. Keep both copies aligned when changing the shared contract. The command requires both valid Google links and rejects restricted customer copy. Empty/invalid data is not published. At most six reviews are shown; request shorter approved text if it exceeds 3,000 characters or a name exceeds 160 characters.

Styles inherit the site's font and color, scope all selectors to `.fss-reviews`, wrap long text, and include keyboard focus and 48px link targets. Inline CSS meets the builder's no-external-stylesheet rule. No custom scripts, embeds, credentials, paid services, or runtime network requests are needed. Run the normal HTML validator before publication. Reviews are manually updated when the business requests a change.
