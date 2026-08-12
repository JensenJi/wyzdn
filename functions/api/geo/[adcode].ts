export const onRequest = async ({ request, params }) => {
  const adcode = params.adcode;
  if (!adcode || !/^\d{6}$/.test(adcode)) {
    return new Response(JSON.stringify({ error: "Invalid adcode" }), {
      status: 400,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
    });
  }

  const url = new URL(request.url);
  const useFull = url.searchParams.get("full") !== "false";
  const suffix = useFull ? "_full.json" : ".json";

  const urls = [
    `https://geo.datav.aliyun.com/areas_v3/bound/${adcode}${suffix}`,
    `https://geo.datav.aliyun.com/areas_v3/bound/${adcode}.json`,
    `https://geo.datav.aliyun.com/areas_v3/bound/${adcode}_full.json`,
  ];

  for (const fetchUrl of urls) {
    try {
      const r = await fetch(fetchUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          "Referer": "https://datav.aliyun.com/",
        },
      });
      if (r.ok) {
        const gj = await r.json();
        return new Response(JSON.stringify(gj), {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "public, max-age=86400",
          },
        });
      }
    } catch {}
  }

  return new Response(JSON.stringify({ error: "GeoJSON not found" }), {
    status: 404,
    headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
  });
};