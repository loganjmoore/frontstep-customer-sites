// Static renderer mirrored from portal src/lib/google-reviews.ts. Keep markup in sync.
const escape = (value) => value.replace(/[&<>"']/g, c => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[c]));
export function googleReviewUrl(value) {
  try {
    if (typeof value !== "string") return null;
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port &&
      (url.hostname === "google.com" || url.hostname.endsWith(".google.com") || url.hostname === "g.page" || url.hostname === "maps.app.goo.gl") ? url.href : null;
  } catch { return null; }
}
export function renderGoogleReviews(data) {
  const profile = googleReviewUrl(data?.profileUrl);
  if (!profile || !Array.isArray(data?.reviews)) return "";
  const reviews = data.reviews.filter(r => r && typeof r.name === "string" && r.name.trim() && typeof r.text === "string" && r.text.trim() && Number.isInteger(r.rating) && r.rating >= 1 && r.rating <= 5).slice(0, 6);
  if (!reviews.length) return "";
  const leave = googleReviewUrl(data.reviewUrl);
  return `<section class="fss-reviews" aria-label="Google reviews">
<h2>From our customers</h2><p>Selected Google reviews, supplied by the business.</p>
${reviews.map(r => `<figure><p>${r.rating} out of 5</p><blockquote>${escape(r.text.slice(0, 3000))}</blockquote><figcaption>${escape(r.name.slice(0, 160))}</figcaption></figure>`).join("\n")}
<p><a href="${escape(profile)}" rel="noopener noreferrer">Read reviews on Google</a>${leave ? ` · <a href="${escape(leave)}" rel="noopener noreferrer">Leave a review</a>` : ""}</p>
</section>`;
}
