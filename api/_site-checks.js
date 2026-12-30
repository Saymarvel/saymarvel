// The 15 checks, their weights per industry, and the advice for each.
export const INDUSTRIES = ["salon", "rental", "clinic", "restaurant", "shop", "other"];

const NAMES = {
  speed: "Speed on a phone",
  phone: "Fits a phone screen",
  cta: "Book or buy button on the first screen",
  online: "Book or buy online",
  prices: "Prices easy to find",
  tel: "Phone number you can tap",
  contact: "WhatsApp, chat or contact form",
  headline: "Clear headline",
  reviews: "Reviews on the site",
  address: "Address and map",
  hours: "Opening hours",
  photos: "Real photos",
  secure: "Secure site",
  google: "Google basics",
  life: "Signs of life",
};

// Raw weights; each industry is scaled to 100. 0 means the check is skipped.
const BASE = { speed: 14, phone: 8, cta: 10, online: 10, prices: 8, tel: 5, contact: 5, headline: 6, reviews: 8, address: 5, hours: 4, photos: 5, secure: 4, google: 5, life: 3 };
const WEIGHTS = {
  salon:      { ...BASE, online: 12, photos: 6, hours: 5 },
  rental:     { ...BASE, online: 14, photos: 10, reviews: 9, hours: 0, address: 3, tel: 3 },
  clinic:     { ...BASE, tel: 8, reviews: 9, hours: 6, address: 6, prices: 6 },
  restaurant: { ...BASE, hours: 8, address: 7, prices: 9, online: 10, photos: 7, cta: 8 },
  shop:       { ...BASE, speed: 16, online: 14, prices: 10, reviews: 10, address: 0, hours: 0, tel: 3 },
  other:      { ...BASE },
};

export function weightsFor(industry) {
  const w = WEIGHTS[industry] || WEIGHTS.other;
  const total = Object.values(w).reduce((a, b) => a + b, 0);
  const out = {};
  for (const [k, v] of Object.entries(w)) out[k] = Math.round((v * 1000) / total) / 10;
  return out;
}

const EXAMPLE = { salon: "Hair salon in Galway", rental: "Sea-view holiday cottage in Kerry", clinic: "Family dentist in Auckland", restaurant: "Italian restaurant in Cork", shop: "Handmade soy candles, shipped across Ireland", other: "Plumber in Dublin" };
const VERB = { salon: "book", rental: "book", clinic: "book", restaurant: "book a table", shop: "buy", other: "book or buy" };

const TOOLS = {
  salon: /fresha\.com|timely\.(com|nz)|gettimely\.com|squareup\.com|square\.site|booksy\.com|vagaro\.com|phorest\.com|treatwell\.|setmore\.com|simplybook\.|mindbodyonline\.com|glossgenius\.com|acuityscheduling\.com|calendly\.com|zenoti\.com|boulevard\.io/i,
  rental: /lodgify\.com|hostaway\.com|smoobu\.com|beds24\.com|guesty\.com|ownerrez\.com|hospitable\.com|uplisting\.io|cloudbeds\.com|little-hotelier\.com|checkfront\.com|bookingsync\.com|hostfully\.com|direct-book|availability/i,
  clinic: /zocdoc\.com|nexhealth\.com|localmed\.com|dentally\.|cliniko\.com|jane\.app|hotdoc\.com\.au|healthengine\.com\.au|doctolib\.|calendly\.com|acuityscheduling\.com|setmore\.com|simplybook\.|opencare\.com/i,
  restaurant: /opentable\.|resy\.com|sevenrooms\.com|quandoo\.|thefork\.|resdiary\.com|tock\.com|bookatable|yelp\.com\/reservations|ubereats\.com|deliveroo\.|doordash\.com|menulog\.|just-eat|toasttab\.com/i,
  shop: /cdn\.shopify\.com|myshopify\.com|woocommerce|add[ -]to[ -]cart|add[ -]to[ -]bag|\/cart\b|checkout|bigcommerce|squarespace-commerce|ecwid|wix-?stores|snipcart/i,
};
TOOLS.other = new RegExp([TOOLS.salon, TOOLS.rental, TOOLS.clinic, TOOLS.restaurant, TOOLS.shop].map(r => r.source).join("|"), "i");

const CTA_WORDS = /\b(book(ing)?( now| online| an? (appointment|table|visit|stay|consultation))?|appointments?|reserve( a table)?|reservations?|check availability|schedule|buy now|shop now|order (now|online)|add to (cart|bag)|get started)\b/i;
const INDUSTRY_WORDS = {
  salon: /salon|hair|nail|beauty|barber|spa|lash|brow|skin|massage|facial|wax|stylist/i,
  rental: /holiday|vacation|cottage|cabin|villa|apartment|lodge|chalet|bach|stay|rental|guest ?house|b&b|accommodation/i,
  clinic: /dent|clinic|doctor|medical|physio|chiro|health|orthodont|therapy|vet|smile|teeth/i,
  restaurant: /restaurant|cafe|café|bistro|kitchen|bar|grill|pizza|bakery|eat|dining|food|coffee/i,
  shop: /shop|store|buy|collection|wear|jewel|skincare|candles|gifts|clothing|handmade/i,
  other: /./,
};
const PRICE = /(?:[$€£₦]|NZ\$|A\$|AU\$|C\$|CA\$)\s?\d{1,5}(?:[.,]\d{2})?|\b\d{1,5}(?:[.,]\d{2})?\s?(?:USD|EUR|GBP|NZD|AUD|CAD|euro)\b|\bfrom\s+\d{2,4}\b/i;
const PRICE_LINK = /href=["'][^"']*(price|pricing|prices|rates|services|menu|treatments|tariff|fees|shop|collections|products)[^"']*["']/i;
const REVIEWS = /testimonial|reviews?\b|rated\s+\d|★|⭐|\d(\.\d)?\s?(out of|\/)\s?5|trustpilot|elfsight|google reviews|tripadvisor|aggregateRating|judge\.me|yotpo|stamped\.io|okendo|loox|reviews\.io|feefo/i;
const ADDRESS = /maps\.google|google\.[a-z.]+\/maps|goo\.gl\/maps|maps\.app\.goo\.gl|"streetAddress"|<address\b|\b\d{1,5}\s+[A-Z][a-z]+(\s[A-Z][a-z]+)*\s+(Street|St|Road|Rd|Avenue|Ave|Lane|Ln|Drive|Dr|Boulevard|Blvd|Place|Pl|Way|Terrace|Court|Ct|Parade|Square)\b|\b[A-Z]\d{2}\s?[A-Z0-9]{4}\b|\b[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}\b/;
const HOURS = /opening hours|open(ing)? times|business hours|hours of operation|"openingHours|\b(mon|monday)\b[^<]{0,40}\b(fri|friday|sat|saturday|sun|sunday)\b|\b\d{1,2}(:\d{2})?\s?(am|pm)\s?[-–to]{1,4}\s?\d{1,2}(:\d{2})?\s?(am|pm)\b|\b\d{1,2}:\d{2}\s?[-–]\s?\d{1,2}:\d{2}\b/i;
const SOCIAL = /instagram\.com|facebook\.com|tiktok\.com|linkedin\.com|youtube\.com|pinterest\.|x\.com\/|twitter\.com/i;
const CHAT = /wa\.me|api\.whatsapp\.com|whatsapp:\/\/|tawk\.to|intercom|crisp\.chat|tidio|livechat|drift\.com|messenger\.com|m\.me\/|hubspot.*(chat|conversations)|zendesk|<form\b[\s\S]{0,4000}?(type=["']email|name=["']email|<textarea)/i;

const g = (id, w, status, detail, fix) => {
  const f = status === "Good" ? 1 : status === "Fix" ? 0.5 : 0;
  return { id, name: NAMES[id], max: w[id], points: Math.round(w[id] * f * 10) / 10, status, detail, fix: status === "Good" ? null : fix };
};

export function speedCheck(psi, industry) {
  const w = weightsFor(industry);
  if (!psi) return { id: "speed", name: NAMES.speed, max: w.speed, points: 0, status: "Not measured", detail: "Google's speed test didn't answer in time", fix: null };
  const pct = Math.round(psi.perf * 100);
  const status = pct >= 70 ? "Good" : pct >= 40 ? "Slow" : "Very slow";
  const lcp = psi.lcpSeconds ? `, main content shows after ${psi.lcpSeconds}s` : "";
  const fix = industry === "shop"
    ? "Speed up your shop on phones: compress product photos and remove apps you don't use. Slow pages lose sales."
    : "Make your home page load faster on phones: shrink large photos and remove plugins and scripts you don't use.";
  return { id: "speed", name: NAMES.speed, max: w.speed, points: Math.round(w.speed * psi.perf * 10) / 10, status,
    detail: `Google speed score ${pct} out of 100${lcp}`, fix: status === "Good" ? null : fix };
}

export function analysePage(html, finalUrl, industry, year) {
  const w = weightsFor(industry);
  const verb = VERB[industry] || VERB.other;
  const tools = TOOLS[industry] || TOOLS.other;

  const headEnd = html.search(/<\/head>/i);
  const head = headEnd > 0 ? html.slice(0, headEnd) : html.slice(0, 20000);
  const bodyStart = Math.max(0, html.search(/<body/i));
  const body = html.slice(bodyStart).replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, " ");
  const text = body.replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/\s+/g, " ");
  const top = body.slice(0, Math.min(body.length, Math.max(12000, Math.floor(body.length * 0.25))));
  const ldjson = (html.match(/<script[^>]+application\/ld\+json[^>]*>[\s\S]*?<\/script>/gi) || []).join(" ");
  const links = body.match(/<(a|button)\b[^>]*>[\s\S]*?<\/\1>/gi) || [];
  const isCta = tag => tools.test(tag) || CTA_WORDS.test(tag.replace(/<[^>]+>/g, " "));
  const out = [];
  const add = c => { if (w[c.id] > 0) out.push(c); };

  // 2. Fits a phone screen
  const viewport = /<meta[^>]+name=["']viewport["'][^>]*>/i.exec(head)?.[0] || "";
  const fits = /width=device-width/i.test(viewport);
  const blocksZoom = /user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/i.test(viewport);
  add(g("phone", w, fits ? (blocksZoom ? "Fix" : "Good") : "Missing",
    fits ? (blocksZoom ? "Fits phones, but stops people zooming in" : "Set up for phone screens") : "Not set up for phone screens",
    fits ? "Let people zoom in on phones, so prices and small text are easy to read." : "Make your website fit phone screens, since most people visit from their phone."));

  // 3. CTA on first screen
  const topCta = (top.match(/<(a|button)\b[^>]*>[\s\S]*?<\/\1>/gi) || []).some(isCta);
  const anyCta = topCta || links.some(isCta);
  add(g("cta", w, topCta ? "Good" : anyCta ? "Fix" : "Missing",
    topCta ? "Button near the top" : anyCta ? "Button found, but lower down the page" : "No clear button found",
    anyCta ? `Move your main button to the top of your home page, so people can ${verb} without scrolling.`
           : `Add a clear button at the top of your home page that lets people ${verb} in one tap.`));

  // 4. Book or buy online (industry specific)
  const hasTool = tools.test(body);
  let online;
  if (industry === "rental") {
    const onlyAirbnb = !hasTool && /airbnb\.|vrbo\.com|booking\.com\/hotel/i.test(body);
    online = g("online", w, hasTool ? "Good" : onlyAirbnb ? "Fix" : "Missing",
      hasTool ? "Guests can check dates and book direct" : onlyAirbnb ? "Bookings go to Airbnb, Vrbo or Booking.com" : "No way to check dates or book",
      onlyAirbnb ? "Add a direct booking calendar, so guests can book with you and you keep the fees you pay platforms."
                 : "Add an availability calendar with online booking, so guests can book without emailing.");
  } else if (industry === "restaurant") {
    const pdfMenu = /href=["'][^"']*menu[^"']*\.pdf/i.test(body) || /href=["'][^"']*\.pdf["'][^>]*>[^<]*menu/i.test(body);
    const textMenu = /\bmenu\b/i.test(text) && PRICE.test(text);
    online = g("online", w, hasTool && textMenu ? "Good" : hasTool || textMenu ? "Fix" : "Missing",
      hasTool && textMenu ? "Table booking and a readable menu" : hasTool ? (pdfMenu ? "Table booking, but the menu is a PDF" : "Table booking, but no menu on the page") : textMenu ? "Menu shown, but no online table booking" : "No online booking or menu found",
      !hasTool ? "Add online table booking, so people can reserve at any hour without calling."
               : "Put your menu on the page as text, not a PDF. It loads faster on phones and Google can read it.");
  } else if (industry === "clinic") {
    const newPatient = /new patients?|first visit|new client/i.test(text);
    online = g("online", w, hasTool ? "Good" : newPatient ? "Fix" : "Missing",
      hasTool ? "Patients can book online" : newPatient ? "Mentions new patients, but no online booking" : "No online booking found",
      "Add online booking for new patients, so they can pick a time without calling during opening hours.");
  } else if (industry === "shop") {
    const policies = /shipping|delivery|returns?|refund/i.test(text);
    online = g("online", w, hasTool && policies ? "Good" : hasTool ? "Fix" : "Missing",
      hasTool && policies ? "Cart, checkout and shipping info" : hasTool ? "Cart found, but no shipping or returns info" : "No cart or checkout found",
      hasTool ? "Show shipping costs, delivery times and your returns policy before checkout. Surprises at checkout lose sales."
              : "Add a cart and checkout, so people can buy without messaging you.");
  } else {
    online = g("online", w, hasTool ? "Good" : "Missing",
      hasTool ? "Online booking or checkout found" : "No online booking tool found",
      "Add online booking, so people can book at any hour without calling.");
  }
  add(online);

  // 5. Prices
  const priceWord = industry === "clinic" ? "fees" : industry === "restaurant" ? "menu prices" : "prices";
  add(g("prices", w, PRICE.test(text) ? "Good" : PRICE_LINK.test(body) ? "Fix" : "Missing",
    PRICE.test(text) ? "Prices shown on the home page" : PRICE_LINK.test(body) ? "Prices are on another page" : "No prices found",
    PRICE_LINK.test(body) ? `Show a few starting ${priceWord} on your home page, so people don't have to hunt for them.`
                          : `Add your ${priceWord}, or at least starting ${priceWord}. People who can't see a price often leave.`));

  // 6. Tap to call
  const tel = /href=["']tel:/i.test(body);
  const number = /(\+\d{1,3}[\s-]?)?\(?\d{2,4}\)?[\s-]\d{3,4}[\s-]?\d{3,4}/.test(text);
  add(g("tel", w, tel ? "Good" : number ? "Fix" : "Missing",
    tel ? "Phone number can be tapped to call" : number ? "Phone number shown, but can't be tapped" : "No phone number found",
    number ? "Make your phone number a tap-to-call link, so people can ring you in one tap from their phone."
           : "Add a phone number people can tap to call."));

  // 7. WhatsApp, chat or form
  add(g("contact", w, CHAT.test(body) ? "Good" : /mailto:/i.test(body) ? "Fix" : "Missing",
    CHAT.test(body) ? "WhatsApp, chat or a contact form" : /mailto:/i.test(body) ? "Only an email link" : "No quick way to message you",
    "Add a WhatsApp button or a short contact form, so people can ask a quick question without leaving your site."));

  // 8. Headline
  const h1 = (/<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(body)?.[1] || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const clear = h1 && (INDUSTRY_WORDS[industry] || INDUSTRY_WORDS.other).test(h1) && h1.split(" ").length <= 14;
  add(g("headline", w, clear ? "Good" : h1 ? "Fix" : "Missing",
    h1 ? `Headline: "${h1.slice(0, 80)}"` : "No main headline found",
    h1 ? `Rewrite your main headline to say what you do and where, like "${EXAMPLE[industry] || EXAMPLE.other}", so visitors and Google get it at once.`
       : `Add a main headline that says what you do and where, like "${EXAMPLE[industry] || EXAMPLE.other}".`));

  // 9. Reviews
  add(g("reviews", w, REVIEWS.test(body) || /aggregateRating/i.test(ldjson) ? "Good" : "Missing",
    REVIEWS.test(body) ? "Reviews or testimonials shown" : "No reviews on the site",
    industry === "shop" ? "Show product reviews with star ratings. Shoppers trust other buyers more than product descriptions."
                        : "Show 3 to 5 real reviews with names, or embed your Google reviews. People trust other customers more than your own words."));

  // 10. Address and map
  if (w.address > 0) {
    const addr = ADDRESS.test(body) || /"address"/i.test(ldjson);
    const map = /maps\.google|google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps|<iframe[^>]+maps/i.test(body);
    add(g("address", w, addr && map ? "Good" : addr || map ? "Fix" : "Missing",
      addr && map ? "Address and map link" : addr ? "Address shown, but no map link" : map ? "Map, but no written address" : "No address found",
      addr ? "Link your address to Google Maps, so people can get directions in one tap." : "Add your full address with a Google Maps link, so people can find you."));
  }

  // 11. Opening hours
  if (w.hours > 0) {
    add(g("hours", w, HOURS.test(text) || /openingHours/i.test(ldjson) ? "Good" : "Missing",
      HOURS.test(text) ? "Opening hours shown" : "No opening hours found",
      "Add your opening hours, so people know when they can come in or call."));
  }

  // 12. Photos
  const imgs = body.match(/<img\b[^>]*>/gi) || [];
  const withAlt = imgs.filter(t => /\balt=["'][^"']{3,}["']/i.test(t)).length;
  const need = industry === "rental" ? 10 : 6;
  const enough = imgs.length >= need;
  add(g("photos", w, enough && withAlt >= imgs.length / 2 ? "Good" : enough || imgs.length >= 3 ? "Fix" : "Missing",
    `${imgs.length} photos, ${withAlt} with descriptions`,
    !enough ? (industry === "rental" ? "Add at least 10 good photos: every room, the view and the outside. Guests decide on photos."
                                     : "Add more real photos of your work, your place and your team. Stock photos don't build trust.")
            : "Add short descriptions (alt text) to your photos, so Google can show them in image search."));

  // 13. Secure site
  const https = /^https:/i.test(finalUrl || "");
  const mixed = /\s(src|href)=["']http:\/\/(?!localhost)[^"']+\.(js|css|png|jpe?g|webp|gif|svg)/i.test(html);
  add(g("secure", w, https && !mixed ? "Good" : https ? "Fix" : "Missing",
    https ? (mixed ? "Secure, but some files load insecurely" : "Secure (https)") : "Not secure (no https)",
    https ? "Load all images and files over https, so browsers don't show a warning."
          : "Turn on https (a free SSL certificate), so browsers don't show \"Not secure\" next to your site."));

  // 14. Google basics
  const title = (/<title[^>]*>([\s\S]*?)<\/title>/i.exec(head)?.[1] || "").trim();
  const desc = /<meta[^>]+name=["']description["'][^>]+content=["'][^"']{50,}/i.test(head) || /<meta[^>]+content=["'][^"']{50,}["'][^>]+name=["']description["']/i.test(head);
  const schema = /"@type"\s*:\s*"?\[?\s*"?(LocalBusiness|Organization|Store|Restaurant|Dentist|MedicalClinic|BeautySalon|HairSalon|DaySpa|NailSalon|LodgingBusiness|VacationRental|Hotel|Product|OnlineStore)/i.test(ldjson);
  const goodTitle = title.length >= 10 && title.length <= 70;
  const parts = [goodTitle, desc, schema].filter(Boolean).length;
  add(g("google", w, parts === 3 ? "Good" : parts >= 1 ? "Fix" : "Missing",
    `Page title ${goodTitle ? "OK" : "missing or too long"}, description ${desc ? "OK" : "missing"}, business details tag ${schema ? "found" : "missing"}`,
    !schema ? "Add a business details tag (schema) with your name, address, hours and type, so Google can show you properly in search and Maps."
            : "Write a page title under 60 characters and a one-line description that say what you do and where."));

  // 15. Signs of life
  const years = [...text.matchAll(/(?:©|&copy;|copyright)\s*(?:\d{4}\s*[-–]\s*)?(\d{4})/gi)].map(m => +m[1]);
  const latest = years.length ? Math.max(...years) : null;
  const social = SOCIAL.test(body);
  const fresh = latest === null || latest >= year - 1;
  add(g("life", w, fresh && social ? "Good" : fresh || social ? "Fix" : "Missing",
    `${latest ? `Copyright ${latest}` : "No copyright year"}${social ? ", social links found" : ", no social links"}`,
    !fresh ? `Update the copyright year in your footer (it says ${latest}). An old year makes people wonder if you're still open.`
           : "Link your Instagram or Facebook, so people can see recent work and know you're active."));

  return out;
}
