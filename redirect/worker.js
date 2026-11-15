// coupon.pinda.kr 전 경로 -> trip.pinda.kr 대응 경로 301 (2026-11-15 사용자 결정: coupon 을 trip 에 통합)
// 주의: 정적 에셋 없음. 이 워커가 coupon.pinda.kr 커스텀 도메인을 그대로 가진다(GA4·검색등록 유지).
const TRIP = "https://trip.pinda.kr";

// 상점 슬러그 -> trip 대응 경로 (여행 상점은 해당 섹션, 쇼핑 상점은 할인 모음)
export const MAP = {
  agoda: "/hotels", hotelscom: "/hotels", hotelscombined: "/hotels", expedia: "/hotels",
  yanolja: "/hotels", nolinterparktour: "/hotels", rakuten: "/hotels", triple: "/hotels",
  tripcom: "/posts/trip-com-code-november",
  klook: "/posts/klook-coupon-guide",
  kkday: "/tours", myrealtrip: "/tours",
  skyscanner: "/flights",
  airalo: "/esim", usimsa: "/posts/esim-auto-discount",
  coupang: "/deals", gmarket: "/deals", iherb: "/deals", aliexpress: "/deals",
  temu: "/deals", shein: "/deals", zigzag: "/deals", farfetch: "/deals",
};

const BING_AUTH = "86415BFFA0E8468FBD1D2BF2EEAB94C2"; // 빙 웹마스터 소유확인(기존 메타태그와 같은 값)

const redirect = (to) => new Response(null, { status: 301, headers: { Location: to, "Cache-Control": "public, max-age=3600" } });

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === "/robots.txt") {
      return new Response(
        "User-agent: *\nAllow: /\nUser-agent: Yeti\nAllow: /\nSitemap: https://coupon.pinda.kr/sitemap.xml\n",
        { headers: { "Content-Type": "text/plain; charset=UTF-8" } }
      );
    }
    if (path === "/sitemap.xml") {
      // 옛 URL 목록(전부 301). 검색엔진이 이전을 빨리 발견하도록 한시적으로 유지
      const urls = ["/", ...Object.keys(MAP).map((k) => `/${k}/`)];
      const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
        urls.map((u) => `  <url><loc>https://coupon.pinda.kr${u}</loc><lastmod>2026-11-15</lastmod></url>`).join("\n") + `\n</urlset>\n`;
      return new Response(body, { headers: { "Content-Type": "application/xml; charset=UTF-8" } });
    }
    if (path === "/BingSiteAuth.xml") {
      return new Response(`<?xml version="1.0"?>\n<users>\n\t<user>${BING_AUTH}</user>\n</users>`, { headers: { "Content-Type": "application/xml; charset=UTF-8" } });
    }

    if (path === "/" || path === "/index.html") return redirect(`${TRIP}/deals`);
    if (path === "/favicon.svg") return redirect(`${TRIP}/favicon.ico`);
    if (path.startsWith("/og/")) return redirect(`${TRIP}/og-default.png`);
    if (path === "/stores.json") return redirect(`${TRIP}/deals`);

    const slug = path.replace(/^\/+/, "").split("/")[0].toLowerCase().replace(/\.html$/, "");
    if (Object.prototype.hasOwnProperty.call(MAP, slug)) return redirect(`${TRIP}${MAP[slug]}`);

    // 그 밖의 모든 옛 경로는 trip 할인 모음으로
    return redirect(`${TRIP}/deals`);
  },
};
