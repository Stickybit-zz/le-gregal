// Aides SEO : texte brut, descriptions, textes alternatifs, billets trop courts.

// En dessous de ce nombre de mots (hors commentaires), un billet est en noindex
// et absent du sitemap. Ajouter du texte au billet suffit à le réactiver.
export const MIN_INDEXABLE_WORDS = 50;

// Catégories Blogger géographiques → nom de lieu lisible
const PLACES = {
  "Corse": "Corse",
  "Sardaigne": "Sardaigne",
  "Baléares": "Baléares",
  "Gibraltar : avant-après": "Gibraltar",
  "Maroc : Essaouira": "Essaouira, Maroc",
  "Canaries": "Canaries",
  "Cap Vert": "Cap-Vert",
  "La Barbade": "La Barbade",
  "Grenade": "Grenade",
  "Les Grenadines (Carriacou - Union -Tobago Cays - Canouan - Bequia)": "Grenadines",
  "Martinique": "Martinique",
  "Guadeloupe (Marie Galante - Les Saintes)": "Guadeloupe",
  "La Dominique": "La Dominique",
  "Antigua": "Antigua",
  "Saint Martin": "Saint-Martin",
  "Bermudes": "Bermudes",
  "Açores": "Açores",
};

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

const escapeAttr = (s) => s
  .replace(/&/g, "&amp;").replace(/"/g, "&quot;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;");

// HTML → texte, sans le message de repli des balises <video>
export function plainText(html) {
  return String(html ?? "")
    .replace(/<video\b[\s\S]*?<\/video>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, e) => ENTITIES[e])
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/\s+/g, " ")
    .trim();
}

export function excerpt(html, length = 200) {
  const text = plainText(html);
  return text.length > length ? text.slice(0, length) + "…" : text;
}

export function isThin(post) {
  const text = plainText(post?.content);
  return (text ? text.split(" ").length : 0) < MIN_INDEXABLE_WORDS;
}

// « Corse, septembre 2008 », ou la date seule si le lieu est inconnu
function context(post) {
  const place = (post.categories || []).map((c) => PLACES[c]).find(Boolean);
  const date = new Date(post.published).toLocaleDateString("fr-FR", {
    month: "long", year: "numeric", timeZone: "UTC",
  });
  return place ? `${place}, ${date}` : date;
}

export function postDescription(post) {
  if (!post?.published) return "";
  const text = plainText(post.content);
  if (text.length >= 70) return excerpt(post.content, 160);
  const kind = /<video\b/i.test(post.content) ? "Vidéo du" : "Billet du";
  return `${post.title} (${context(post)}). ${text ? text + " " : ""}`
    + `${kind} carnet de bord du Grégal, tour de l'Atlantique en voilier.`;
}

export function photoAlt(post, index = 1, total = 1) {
  const suffix = total > 1 ? ` (photo ${index} sur ${total})` : "";
  return `${post.title} — ${context(post)}${suffix}`;
}

// Complète les alt vides et retire les icônes mortes de l'éditeur Blogger
export function withImageAlts(html, post) {
  const content = String(html ?? "").replace(/<img\b[^>]*blank\.gif[^>]*>/gi, "");
  const total = (content.match(/<img\b/gi) || []).length;
  let index = 0;
  return content.replace(/<img\b[^>]*>/gi, (tag) => {
    index++;
    if (/\balt="[^"]+"/i.test(tag)) return tag;
    const alt = escapeAttr(photoAlt(post, index, total));
    return tag.replace(/\s+alt="[^"]*"/i, "").replace(/^<img/i, () => `<img alt="${alt}"`);
  });
}

// Texte alternatif des photos de l'album : { "album/fichier.jpg" → alt du billet }
// Le nom exact prime ; la casse n'est ignorée que si un seul fichier correspond
// (DSC_0598.JPG et DSC_0598.jpg sont deux photos différentes).
export function albumAlts(posts, photos) {
  const exact = new Map();
  const byLower = new Map();
  for (const post of posts) {
    const files = [...post.content.matchAll(/<img\b[^>]*src="\/photos\/([^"]+)"/gi)]
      .map((m) => m[1].split("/").pop());
    files.forEach((name, i) => {
      if (exact.has(name)) return;
      exact.set(name, photoAlt(post, i + 1, files.length));
      const key = name.toLowerCase();
      byLower.set(key, [...(byLower.get(key) || []), name]);
    });
  }

  const map = {};
  for (const photo of photos) {
    const name = photo.split("/").pop();
    const candidates = byLower.get(name.toLowerCase()) || [];
    const match = exact.has(name) ? name : candidates.length === 1 ? candidates[0] : null;
    if (match) map[photo] = exact.get(match);
  }
  return map;
}
