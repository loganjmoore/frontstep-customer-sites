// Local only: prints a self-contained snippet; never writes or publishes a site.
import { readFileSync } from "node:fs";
import { renderGoogleReviews, googleReviewUrl } from "./google-reviews.mjs";
const file = process.argv[2];
if (!file) throw new Error("Provide an approved review JSON file");
const data = JSON.parse(readFileSync(file, "utf8"));
if (!googleReviewUrl(data?.reviewUrl)) throw new Error("Provide the business's Google leave-review URL");
if (data.reviews?.some(r => /\b(ai|agent|bot|automation)\b/i.test(`${r?.name} ${r?.text}`))) throw new Error("Review copy contains restricted wording; request suitable approved content");
if (Array.isArray(data.reviews) && data.reviews.some(r => typeof r?.text === "string" && r.text.length > 3000 || typeof r?.name === "string" && r.name.length > 160)) throw new Error("Request shorter approved review text or reviewer name; reviews must not be truncated");
const html = renderGoogleReviews(data);
if (!html) throw new Error("No valid reviews and Google profile link supplied");
const css = readFileSync(new URL("../templates/components/google-reviews.css", import.meta.url), "utf8");
process.stdout.write(`<style>\n${css}</style>\n${html}\n`);
