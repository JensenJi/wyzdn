import { useEffect, useRef, useState, useMemo } from "react";
import * as echarts from "echarts";

const PROVINCE_ADCODES: Record<string, string> = {
  "北京":"110000","天津":"120000","河北":"130000","山西":"140000","内蒙古":"150000",
  "辽宁":"210000","吉林":"220000","黑龙江":"230000","上海":"310000",
  "江苏":"320000","浙江":"330000","安徽":"340000","福建":"350000","江西":"360000","山东":"370000",
  "河南":"410000","湖北":"420000","湖南":"430000","广东":"440000","广西":"450000","海南":"460000",
  "重庆":"500000","四川":"510000","贵州":"520000","云南":"530000","西藏":"540000",
  "陕西":"610000","甘肃":"620000","青海":"630000","宁夏":"640000","新疆":"650000",
  "台湾":"710000","香港":"810000","澳门":"820000",
};

const CITY_ADCODES: Record<string, string> = {
  "北京":"110000","天津":"120000","上海":"310000","重庆":"500000",
  "石家庄":"130100","唐山":"130200","保定":"130600","邯郸":"130400","秦皇岛":"130300","张家口":"130700","承德":"130800","廊坊":"131000","沧州":"130900",
  "太原":"140100","大同":"140200","阳泉":"140300","长治":"140400","晋城":"140500","朔州":"140600","忻州":"140900","吕梁":"141100",
  "沈阳":"210100","大连":"210200","鞍山":"210300","抚顺":"210400","本溪":"210500","丹东":"210600","锦州":"210700","营口":"210800","盘锦":"211100",
  "长春":"220100","吉林":"220200","四平":"220300","辽源":"220400","通化":"220500","白山":"220600","松原":"220700","延吉":"222400",
  "哈尔滨":"230100","齐齐哈尔":"230200","牡丹江":"231000","佳木斯":"230800","大庆":"230600","绥化":"231200","黑河":"231100","鸡西":"230300",
  "南京":"320100","苏州":"320500","无锡":"320200","常州":"320400","徐州":"320300","扬州":"321000","南通":"320600","镇江":"321100","连云港":"320700","淮安":"320800",
  "杭州":"330100","宁波":"330200","温州":"330300","绍兴":"330600","嘉兴":"330400","金华":"330700","台州":"331000","湖州":"330500","衢州":"330800","舟山":"330900",
  "合肥":"340100","芜湖":"340200","蚌埠":"340300","马鞍山":"340500","安庆":"340800","黄山":"341000","阜阳":"341200","亳州":"341600","宣城":"341800",
  "福州":"350100","厦门":"350200","泉州":"350500","漳州":"350600","莆田":"350300","三明":"350400","龙岩":"350800","南平":"350700","宁德":"350900",
  "南昌":"360100","九江":"360400","景德镇":"360200","萍乡":"360300","新余":"360500","鹰潭":"360600","赣州":"360700","吉安":"360800","宜春":"360900","上饶":"361100",
  "济南":"370100","青岛":"370200","淄博":"370300","烟台":"370600","潍坊":"370700","济宁":"370800","泰安":"370900","威海":"371000","日照":"371100","临沂":"371300","枣庄":"370400",
  "郑州":"410100","洛阳":"410300","开封":"410200","平顶山":"410400","安阳":"410500","新乡":"410700","焦作":"410800","许昌":"411000","南阳":"411300","周口":"411600","驻马店":"411700",
  "武汉":"420100","黄石":"420200","十堰":"420300","宜昌":"420500","襄阳":"420600","鄂州":"420700","荆门":"420800","孝感":"420900","荆州":"421000","黄冈":"421100",
  "长沙":"430100","株洲":"430200","湘潭":"430300","衡阳":"430400","邵阳":"430500","岳阳":"430600","常德":"430700","益阳":"430900","郴州":"431000","永州":"431100",
  "广州":"440100","深圳":"440300","珠海":"440400","汕头":"440500","佛山":"440600","东莞":"441900","中山":"442000","江门":"440700","惠州":"441300","湛江":"440800","肇庆":"441200",
  "海口":"460100","三亚":"460200","三沙":"460300","儋州":"460400",
  "成都":"510100","绵阳":"510700","德阳":"510600","宜宾":"511500","南充":"511300","泸州":"510500","自贡":"510300","乐山":"511100","眉山":"511400","达州":"511700",
  "贵阳":"520100","遵义":"520300","六盘水":"520200","安顺":"520400","毕节":"520500","铜仁":"520600",
  "昆明":"530100","曲靖":"530300","玉溪":"530400","保山":"530500","昭通":"530600","丽江":"530700","大理":"532900","红河":"532500",
  "西安":"610100","宝鸡":"610300","咸阳":"610400","渭南":"610500","延安":"610600","汉中":"610700","榆林":"610800","安康":"610900",
  "兰州":"620100","嘉峪关":"620200","金昌":"620300","白银":"620400","天水":"620500","武威":"620600","张掖":"620700","酒泉":"620800",
  "西宁":"630100","海东":"630200",
  "台北":"710100","高雄":"710200","台中":"710400","台南":"710300",
  "呼和浩特":"150100","包头":"150200","乌海":"150300","赤峰":"150400","通辽":"150500","鄂尔多斯":"150600","呼伦贝尔":"150700",
  "南宁":"450100","柳州":"450200","桂林":"450300","梧州":"450400","北海":"450500","防城港":"450600","钦州":"450700","贵港":"450800","玉林":"450900",
  "拉萨":"540100","日喀则":"540200",
  "银川":"640100","石嘴山":"640200","吴忠":"640300","固原":"640400","中卫":"640500",
  "乌鲁木齐":"650100","克拉玛依":"650200","吐鲁番":"650400","哈密":"650500","昌吉":"652300","库尔勒":"652800","阿克苏":"652900","喀什":"653100",
};

const PROVINCE_CONFIG: Record<string, { zoom: number; center?: [number, number]; filterNames?: string[] }> = {
  "海南": { zoom: 1.1, center: [109.7, 19.0], filterNames: ["三沙市", "三沙"] },
  "台湾": { zoom: 1.0, center: [121.0, 23.7] },
  "香港": { zoom: 1.0 },
  "澳门": { zoom: 1.0 },
};

function normalizeName(name: string): string {
  const suffixes = ["壮族自治区", "回族自治区", "维吾尔自治区", "自治区", "特别行政区", "市", "省"];
  for (const s of suffixes) {
    if (name.endsWith(s)) return name.slice(0, -s.length);
  }
  return name;
}

interface AreaData { name: string; value: number }

interface ChinaMapProps {
  data: AreaData[];
  drillLevel: "country" | "province" | "city";
  selectedProvince: string;
  selectedCityAdcode: string;
  onProvinceClick: (name: string) => void;
  onCityClick: (name: string, adcode: string) => void;
}

function getAdcode(drill: string, prov: string, cityAdcode: string): string {
  if (drill === "country") return "100000";
  return drill === "city" ? (cityAdcode || PROVINCE_ADCODES[prov] || "") : PROVINCE_ADCODES[prov] || "";
}

const geoCache = new Map<string, any>();

// Multi-source GeoJSON fetcher: local file → direct Aliyun → proxy API
async function fetchGeoJson(drill: string, prov: string, cityAdcode: string): Promise<any> {
  const adcode = getAdcode(drill, prov, cityAdcode);
  if (!adcode) return null;

  // Source 1: Local file for country level
  if (drill === "country") {
    try {
      const r = await fetch("/geo/100000_full.json");
      if (r.ok) {
        const gj = await r.json();
        if (gj.type === "FeatureCollection" && gj.features) return gj;
      }
    } catch {}
  }

  // Source 2: Direct Aliyun DataV (supports CORS from browser)
  const aliyunUrl = `https://geo.datav.aliyun.com/areas_v3/bound/${adcode}_full.json`;
  try {
    const r = await fetch(aliyunUrl);
    if (r.ok) {
      const gj = await r.json();
      if (gj.type === "FeatureCollection" && gj.features) return gj;
      if (gj.type === "Feature") return { type: "FeatureCollection", features: [gj] };
    }
  } catch {}

  // Source 3: Direct Aliyun without _full suffix
  try {
    const r = await fetch(`https://geo.datav.aliyun.com/areas_v3/bound/${adcode}.json`);
    if (r.ok) {
      const gj = await r.json();
      if (gj.type === "FeatureCollection" && gj.features) return gj;
      if (gj.type === "Feature") return { type: "FeatureCollection", features: [gj] };
    }
  } catch {}

  // Source 4: Local proxy API (server-side fetch with proper headers)
  try {
    const r = await fetch(`/api/geo/${adcode}`);
    if (r.ok) {
      const gj = await r.json();
      if (gj.error) return null;
      if (gj.type === "FeatureCollection" && gj.features) return gj;
      if (gj.type === "Feature") return { type: "FeatureCollection", features: [gj] };
      if (gj.geometry) return { type: "FeatureCollection", features: [{ type: "Feature", properties: gj.properties || {}, geometry: gj.geometry }] };
      return gj;
    }
  } catch {}

  return null;
}

export default function ChinaMap({
  data, drillLevel, selectedProvince, selectedCityAdcode,
  onProvinceClick, onCityClick,
}: ChinaMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);
  const [geoJson, setGeoJson] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const dataMap = useMemo(() => {
    const m: Record<string, number> = {};
    data.forEach((d) => { m[d.name] = d.value; });
    return m;
  }, [data]);

  // Init ECharts instance once
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (chartRef.current) chartRef.current.dispose();
    chartRef.current = echarts.init(el);
    requestAnimationFrame(() => chartRef.current?.resize());
    const resize = () => chartRef.current?.resize();
    window.addEventListener("resize", resize);
    return () => {
      chartRef.current?.dispose();
      chartRef.current = null;
      window.removeEventListener("resize", resize);
    };
  }, []);

  // Fetch GeoJSON with multi-source fallback
  useEffect(() => {
    setLoading(true);

    const cacheKey = `${drillLevel}_${selectedProvince}_${selectedCityAdcode}`;
    if (geoCache.has(cacheKey)) {
      setGeoJson(geoCache.get(cacheKey));
      setLoading(false);
      return;
    }

    fetchGeoJson(drillLevel, selectedProvince, selectedCityAdcode).then((gj) => {
      if (!gj) {
        setGeoJson(null);
        setLoading(false);
        return;
      }

      const config = PROVINCE_CONFIG[selectedProvince];
      if (config?.filterNames && drillLevel === "province") {
        const filtered = {
          ...gj,
          features: (gj.features || []).filter(
            (f: any) => !config.filterNames!.some(fn => (f.properties?.name || "").includes(fn))
          ),
        };
        geoCache.set(cacheKey, filtered);
        setGeoJson(filtered);
      } else {
        geoCache.set(cacheKey, gj);
        setGeoJson(gj);
      }
      setLoading(false);
    }).catch(() => {
      setGeoJson(null);
      setLoading(false);
    });
  }, [drillLevel, selectedProvince, selectedCityAdcode]);

  // Build & set option
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart || !geoJson) return;

    const mapName = `map_${drillLevel}_${selectedProvince}_${selectedCityAdcode}`;
    try { echarts.registerMap(mapName, geoJson as any); } catch {}

    const features = geoJson.features || [];

    const seriesData = features
      .map((f: any) => {
        const raw = f.properties?.name || f.properties?.NAME || "";
        const n = normalizeName(raw);
        return { name: raw, value: dataMap[n] || 0 };
      })
      .filter((d: any) => d.name);

    const config = PROVINCE_CONFIG[selectedProvince];
    const mapZoom = (drillLevel === "province" && config) ? config.zoom : 1.2;
    const mapCenter = (drillLevel === "province" && config?.center) ? config.center : undefined;

    chart.setOption({
      tooltip: {
        trigger: "item",
        formatter: (p: any) => {
          const n = normalizeName(p.name);
          return `<strong>${p.name}</strong><br/>失踪: ${dataMap[n] || 0}人`;
        },
      },
      visualMap: {
        type: "piecewise",
        pieces: [
          { gt: 800, label: "801人以上", color: "#0c0101" },
          { gt: 400, lte: 800, label: "401-800人", color: "#310405" },
          { gt: 200, lte: 400, label: "201-400人", color: "#680a06" },
          { gt: 100, lte: 200, label: "101-200人", color: "#a90b0e" },
          { gt: 50, lte: 100, label: "51-100人", color: "#f53336" },
          { gt: 0, lte: 50, label: "1-50人", color: "#f1b4b5" },
          { value: 0, label: "0人", color: "#FFFFFF" },
        ],
        left: 10,
        bottom: 10,
        orient: "vertical",
        itemWidth: 12,
        itemHeight: 12,
        textStyle: { fontSize: 10 },
      },
      series: [{
        type: "map",
        map: mapName,
        roam: false,
        zoom: mapZoom,
        center: mapCenter,
        selectedMode: false,
        label: { show: true, fontSize: 8, color: "#333" },
        emphasis: {
          label: { show: true, color: "#fff", fontWeight: "bold" },
          itemStyle: { areaColor: "#a90b0e" },
        },
        itemStyle: {
          borderColor: "#3B82F6",
          borderWidth: 1,
          borderType: "dashed",
        },
        data: seriesData,
      }],
      graphic: (selectedProvince === "海南" && drillLevel === "province") ? [
        {
          type: "group",
          left: "75%",
          top: "8%",
          children: [
            { type: "rect", shape: { width: 80, height: 28, r: 4 }, style: { fill: "rgba(255,255,255,0.9)", stroke: "#3B82F6", lineWidth: 1 } },
            { type: "text", style: { text: "含三沙市", fill: "#3B82F6", fontSize: 11, fontWeight: "bold" }, left: 10, top: 6 },
          ],
        },
      ] : [],
    }, true);
    requestAnimationFrame(() => chart.resize());

    chart.off("click");

    const handleMapClick = (params: any) => {
      if (!params?.name) return;
      const shortName = normalizeName(params.name);
      if (drillLevel === "country") {
        if (PROVINCE_ADCODES[shortName]) onProvinceClick(shortName);
      } else if (drillLevel === "province") {
        const feature = geoJson.features?.find(
          (f: any) => normalizeName(f.properties?.name || "") === shortName
        );
        const adcode = feature?.properties?.adcode || feature?.properties?.adcode_jb || CITY_ADCODES[shortName] || "";
        onCityClick(shortName, adcode);
      }
    };

    chart.on("click", "series", handleMapClick);
    chart.on("click", handleMapClick);
  }, [geoJson, dataMap, drillLevel, selectedProvince, selectedCityAdcode, onProvinceClick, onCityClick]);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />
      {loading && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.85)", color: "#999", fontSize: 14, zIndex: 10 }}>
          地图加载中...
        </div>
      )}
      {!loading && !geoJson && (
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.9)", color: "#999", fontSize: 14, zIndex: 10, gap: 8 }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
          <p>该区域地图数据暂未开放</p>
          <p style={{ fontSize: 12, color: "#bbb" }}>可点击"回上级"返回查看</p>
        </div>
      )}
    </div>
  );
}

export { PROVINCE_ADCODES, CITY_ADCODES };
