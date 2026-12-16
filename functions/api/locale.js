const ZH_COUNTRIES = new Set(["CN", "TW", "HK", "MO"]);
const KO_COUNTRIES = new Set(["KR"]);

function langFromAcceptHeader(header) {
  if (!header) return null;
  const lower = header.toLowerCase();
  for (const part of lower.split(",")) {
    const tag = part.split(";")[0].trim();
    if (tag.startsWith("zh")) return "zh";
    if (tag.startsWith("ko")) return "ko";
    if (tag.startsWith("en")) return "en";
  }
  return null;
}

export function onRequestGet({ request }) {
  const country = String(request.cf?.country || "").toUpperCase();
  let lang = null;
  if (ZH_COUNTRIES.has(country)) {
    lang = "zh";
  } else if (KO_COUNTRIES.has(country)) {
    lang = "ko";
  } else {
    lang = langFromAcceptHeader(request.headers.get("accept-language")) || "en";
  }

  return Response.json(
    { ok: true, lang, country: country || null },
    {
      status: 200,
      headers: {
        "Cache-Control": "private, max-age=3600",
        Vary: "Accept-Language, CF-IPCountry"
      }
    }
  );
}
