import { useMemo, useState, useCallback } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChinaMap from "@/components/ChinaMap";
import { Users, Eye, TrendingUp, Heart, ArrowUpCircle, ChevronRight } from "lucide-react";
import ReactECharts from "echarts-for-react";
import type { MissingPerson } from "@/types";

const PROVINCES = [
  "北京","天津","上海","重庆","河北","山西","辽宁","吉林","黑龙江",
  "江苏","浙江","安徽","福建","江西","山东","河南","湖北","湖南",
  "广东","海南","四川","贵州","云南","陕西","甘肃","青海","台湾",
  "内蒙古","广西","西藏","宁夏","新疆",
];

const PROVINCE_SHORT_TO_FULL: Record<string, string> = {
  "北京":"北京市","天津":"天津市","上海":"上海市","重庆":"重庆市",
  "河北":"河北省","山西":"山西省","辽宁":"辽宁省","吉林":"吉林省","黑龙江":"黑龙江省",
  "江苏":"江苏省","浙江":"浙江省","安徽":"安徽省","福建":"福建省","江西":"江西省",
  "山东":"山东省","河南":"河南省","湖北":"湖北省","湖南":"湖南省",
  "广东":"广东省","海南":"海南省","四川":"四川省","贵州":"贵州省","云南":"云南省",
  "陕西":"陕西省","甘肃":"甘肃省","青海":"青海省","台湾":"台湾省",
  "内蒙古":"内蒙古自治区","广西":"广西壮族自治区","西藏":"西藏自治区","宁夏":"宁夏回族自治区","新疆":"新疆维吾尔自治区",
};

const PROVINCE_CITIES: Record<string, string[]> = {
  "北京市": ["东城区","西城区","朝阳区","海淀区","丰台区","通州区","大兴区"],
  "天津市": ["和平区","河东区","河西区","南开区","河北区","红桥区","滨海新区"],
  "上海市": ["黄浦区","徐汇区","长宁区","静安区","普陀区","虹口区","杨浦区","浦东新区"],
  "重庆市": ["渝中区","江北区","沙坪坝区","九龙坡区","南岸区","渝北区","巴南区"],
  "河北省": ["石家庄","唐山","保定","邯郸","秦皇岛","张家口","承德","廊坊","沧州"],
  "山西省": ["太原","大同","阳泉","长治","晋城","朔州","忻州","吕梁"],
  "辽宁省": ["沈阳","大连","鞍山","抚顺","本溪","丹东","锦州","营口","盘锦"],
  "吉林省": ["长春","吉林","四平","辽源","通化","白山","松原","延吉"],
  "黑龙江省": ["哈尔滨","齐齐哈尔","牡丹江","佳木斯","大庆","绥化","黑河","鸡西"],
  "江苏省": ["南京","苏州","无锡","常州","徐州","扬州","南通","镇江","连云港","淮安"],
  "浙江省": ["杭州","宁波","温州","绍兴","嘉兴","金华","台州","湖州","衢州","舟山"],
  "安徽省": ["合肥","芜湖","蚌埠","马鞍山","安庆","黄山","阜阳","亳州","宣城"],
  "福建省": ["福州","厦门","泉州","漳州","莆田","三明","龙岩","南平","宁德"],
  "江西省": ["南昌","九江","景德镇","萍乡","新余","鹰潭","赣州","吉安","宜春","上饶"],
  "山东省": ["济南","青岛","淄博","烟台","潍坊","济宁","泰安","威海","日照","临沂","枣庄"],
  "河南省": ["郑州","洛阳","开封","平顶山","安阳","新乡","焦作","许昌","南阳","周口","驻马店"],
  "湖北省": ["武汉","黄石","十堰","宜昌","襄阳","鄂州","荆门","孝感","荆州","黄冈"],
  "湖南省": ["长沙","株洲","湘潭","衡阳","邵阳","岳阳","常德","益阳","郴州","永州"],
  "广东省": ["广州","深圳","珠海","汕头","佛山","东莞","中山","江门","惠州","湛江","肇庆"],
  "海南省": ["海口","三亚","三沙","儋州"],
  "四川省": ["成都","绵阳","德阳","宜宾","南充","泸州","自贡","乐山","眉山","达州"],
  "贵州省": ["贵阳","遵义","六盘水","安顺","毕节","铜仁"],
  "云南省": ["昆明","曲靖","玉溪","保山","昭通","丽江","大理","红河"],
  "陕西省": ["西安","宝鸡","咸阳","渭南","延安","汉中","榆林","安康"],
  "甘肃省": ["兰州","嘉峪关","金昌","白银","天水","武威","张掖","酒泉"],
  "青海省": ["西宁","海东"],
  "台湾省": ["台北","高雄","台中","台南"],
  "内蒙古自治区": ["呼和浩特","包头","乌海","赤峰","通辽","鄂尔多斯","呼伦贝尔"],
  "广西壮族自治区": ["南宁","柳州","桂林","梧州","北海","防城港","钦州","贵港","玉林"],
  "西藏自治区": ["拉萨","日喀则"],
  "宁夏回族自治区": ["银川","石嘴山","吴忠","固原","中卫"],
  "新疆维吾尔自治区": ["乌鲁木齐","克拉玛依","吐鲁番","哈密","昌吉","库尔勒","阿克苏","喀什"],
};

const SURNAMES = ["王","李","张","刘","陈","杨","赵","黄","周","吴","徐","孙","胡","朱","高","林","何","郭","马","罗"];
const MALE_NAMES = ["伟","强","磊","军","勇","杰","涛","明","超","平","刚","健","峰","辉","鹏","飞","斌","华","志","斌"];
const FEMALE_NAMES = ["芳","娟","敏","静","丽","霞","秀","英","华","燕","萍","玲","红","玉","彩","琳","雪","婷","佳","琪"];
const REASONS = ["走失","离家出走","被拐","失联","其他"];

function generateMockData() {
  const persons: MissingPerson[] = [];
  let id = 1;
  for (let i = 0; i < 2800; i++) {
    const gender = i % 2 === 0 ? "male" as const : "female" as const;
    const nameChars = gender === "male" ? MALE_NAMES : FEMALE_NAMES;
    const name = SURNAMES[i % SURNAMES.length] + nameChars[i % nameChars.length];
    const provIdx = i % PROVINCES.length;
    const province = PROVINCES[provIdx];
    const fullProvince = PROVINCE_SHORT_TO_FULL[province] || province;
    const cities = PROVINCE_CITIES[fullProvince] || [];
    const city = cities.length > 0 ? cities[i % cities.length] : province;
    const districts = ["市中区","任城区","历下区","市南区","金水区","武侯区","鼓楼区","江宁区","西湖区","福田区","罗湖区","朝阳区","海淀区","和平区","河东区"];
    const district = city.endsWith("区") ? city : districts[i % districts.length];
    const year = 2016 + Math.floor(i * 13 % 11);
    const month = Math.floor(i * 7 % 12) + 1;
    const day = Math.floor(i * 5 % 28) + 1;
    const missingDate = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const age = i * 37 % 81 + 1;
    const status = i % 5 === 4 ? "pending" as const : "approved" as const;
    persons.push({
      id: String(id++),
      systemId: `SLR${year}${String(i).padStart(4, "0")}`,
      idCard: `${gender === "male" ? "1101" : "1102"}**********${String(10 + i % 90).padStart(2, "0")}`,
      name,
      age,
      gender,
      province,
      city,
      district,
      missingDate,
      missingReason: REASONS[i % REASONS.length],
      phone: `13800138${String(i).padStart(3, "0")}`,
      wechat: `wx${i}${name}`,
      homeAddress: `${province}${city}某路${i % 100}号`,
      missingLocation: `${city}${["火车站","汽车站","商场","学校","医院","公园"][i % 6]}`,
      description: `身高：${90 + age * 8 + Math.floor(Math.random() * 10)}cm\n体重：${15 + age * 2 + Math.floor(Math.random() * 5)}kg\n特征：${["圆脸白皮肤","瓜子脸大眼睛","方脸浓眉","长脸小嘴","圆脸大眼"][i % 5]}\n衣着：${["红色上衣","蓝色上衣","白色上衣","黑色上衣","绿色上衣"][i % 5]}、${["牛仔裤","运动裤","休闲裤"][i % 3]}`,
      image: `https://picsum.photos/seed/${i}/200/200`,
      createdAt: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}T10:00:00Z`,
      status,
    });
  }
  return persons.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

interface RowStats {
  name: string;
  totalMissing: number;
  activeMissing: number;
  monthlyNew: number;
  reunited: number;
  maleCount: number;
  femaleCount: number;
}

export default function NationalData() {
  const [drillLevel, setDrillLevel] = useState<"country" | "province" | "city">("country");
  const [selectedProvince, setSelectedProvince] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedCityAdcode, setSelectedCityAdcode] = useState("");

  const persons = useMemo(() => generateMockData(), []);
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  // Province-level stats
  const provinceStats = useMemo(() => {
    const map = new Map<string, RowStats>();
    for (const name of PROVINCES) map.set(name, { name, totalMissing: 0, activeMissing: 0, monthlyNew: 0, reunited: 0, maleCount: 0, femaleCount: 0 });
    for (const p of persons) {
      const e = map.get(p.province);
      if (!e) continue;
      e.totalMissing++;
      if (p.status === "approved") e.activeMissing++;
      if (p.id.endsWith("3") || p.id.endsWith("7")) e.reunited++;
      const d = new Date(p.createdAt);
      if (d.getFullYear() === currentYear && d.getMonth() + 1 === currentMonth) e.monthlyNew++;
      if (p.gender === "male") e.maleCount++; else e.femaleCount++;
    }
    return PROVINCES.map((n) => map.get(n)!);
  }, [persons, currentYear, currentMonth]);

  // City-level stats
  const cityStats = useMemo(() => {
    if (!selectedProvince) return [];
    const fullName = PROVINCE_SHORT_TO_FULL[selectedProvince] || selectedProvince;
    const cities = PROVINCE_CITIES[fullName] || [];
    const map = new Map<string, RowStats>();
    for (const c of cities) map.set(c, { name: c, totalMissing: 0, activeMissing: 0, monthlyNew: 0, reunited: 0, maleCount: 0, femaleCount: 0 });
    for (const p of persons) {
      if (p.province !== selectedProvince) continue;
      let e = map.get(p.city);
      if (!e) { map.set(p.city, { name: p.city, totalMissing: 0, activeMissing: 0, monthlyNew: 0, reunited: 0, maleCount: 0, femaleCount: 0 }); e = map.get(p.city)!; }
      e.totalMissing++;
      if (p.status === "approved") e.activeMissing++;
      if (p.id.endsWith("3") || p.id.endsWith("7")) e.reunited++;
      const d = new Date(p.createdAt);
      if (d.getFullYear() === currentYear && d.getMonth() + 1 === currentMonth) e.monthlyNew++;
      if (p.gender === "male") e.maleCount++; else e.femaleCount++;
    }
    const all = Array.from(map.values());
    return all.length > 0 ? all : cities.map((c) => ({ name: c, totalMissing: 0, activeMissing: 0, monthlyNew: 0, reunited: 0, maleCount: 0, femaleCount: 0 }));
  }, [selectedProvince, persons, currentYear, currentMonth]);

  // District-level stats (computed from actual data)
  const districtStats = useMemo(() => {
    if (!selectedCity) return [];
    const map = new Map<string, RowStats>();
    for (const p of persons) {
      if (p.province !== selectedProvince || p.city !== selectedCity) continue;
      const dName = p.district || selectedCity;
      let e = map.get(dName);
      if (!e) { map.set(dName, { name: dName, totalMissing: 0, activeMissing: 0, monthlyNew: 0, reunited: 0, maleCount: 0, femaleCount: 0 }); e = map.get(dName)!; }
      e.totalMissing++;
      if (p.status === "approved") e.activeMissing++;
      if (p.id.endsWith("3") || p.id.endsWith("7")) e.reunited++;
      const d = new Date(p.createdAt);
      if (d.getFullYear() === currentYear && d.getMonth() + 1 === currentMonth) e.monthlyNew++;
      if (p.gender === "male") e.maleCount++; else e.femaleCount++;
    }
    return Array.from(map.values());
  }, [selectedProvince, selectedCity, persons, currentYear, currentMonth]);

  const currentStats = drillLevel === "country" ? provinceStats : drillLevel === "province" ? cityStats : districtStats;
  const sortedStats = useMemo(
    () => [...currentStats].sort((a, b) => (b.maleCount + b.femaleCount) - (a.maleCount + a.femaleCount)),
    [currentStats]
  );
  const chartLabels = sortedStats.map((s) => s.name);
  const chartMale = sortedStats.map((s) => s.maleCount);
  const chartFemale = sortedStats.map((s) => s.femaleCount);

  // Map data changes with drill level
  const mapData = useMemo(() => {
    if (drillLevel === "country") return provinceStats.map((s) => ({ name: s.name, value: s.totalMissing }));
    if (drillLevel === "province") return cityStats.map((s) => ({ name: s.name, value: s.totalMissing }));
    return districtStats.map((s) => ({ name: s.name, value: s.totalMissing }));
  }, [drillLevel, provinceStats, cityStats, districtStats]);

  const totalMissing = useMemo(() => persons.length, [persons]);
  const activeMissing = useMemo(() => persons.filter((p) => p.status === "approved").length, [persons]);
  const monthlyNew = useMemo(() => persons.filter((p) => { const d = new Date(p.createdAt); return d.getFullYear() === currentYear && d.getMonth() + 1 === currentMonth; }).length, [persons, currentYear, currentMonth]);
  const reunited = useMemo(() => provinceStats.reduce((sum, s) => sum + s.reunited, 0), [provinceStats]);

  const chartOption = useMemo(() => ({
    tooltip: { trigger: "axis" as const, axisPointer: { type: "shadow" as const } },
    legend: { data: ["男", "女"], bottom: 0 },
    grid: { left: "3%", right: "4%", bottom: "20%", containLabel: true },
    xAxis: { type: "category" as const, data: chartLabels, axisLabel: { rotate: chartLabels.length > 10 ? 45 : 0, fontSize: 11 } },
    yAxis: { type: "value" as const },
    series: [
      {
        name: "男",
        type: "bar",
        barWidth: 15,
        data: chartMale,
        itemStyle: { color: "#3B82F6" },
        label: { show: true, position: "top", fontSize: 10, color: "#999" },
      },
      {
        name: "女",
        type: "bar",
        barWidth: 15,
        data: chartFemale,
        itemStyle: { color: "#EF4444" },
        label: { show: true, position: "top", fontSize: 10, color: "#999" },
      },
    ],
  }), [chartLabels, chartMale, chartFemale]);

  const stats = [
    { label: "累计失联", value: totalMissing, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "现有失联", value: activeMissing, icon: Eye, color: "text-orange-600", bg: "bg-orange-50" },
    { label: "本月新增", value: monthlyNew, icon: TrendingUp, color: "text-green-600", bg: "bg-green-50" },
    { label: "圆满团聚", value: reunited, icon: Heart, color: "text-red-600", bg: "bg-red-50" },
  ];

  const handleProvinceClick = useCallback((name: string) => {
    setSelectedProvince(name);
    setSelectedCity("");
    setSelectedCityAdcode("");
    setDrillLevel("province");
  }, []);

  const handleCityClick = useCallback((name: string, adcode: string) => {
    setSelectedCity(name);
    setSelectedCityAdcode(adcode);
    setDrillLevel("city");
  }, []);

  const handleRowClick = useCallback((name: string) => {
    if (drillLevel === "country") handleProvinceClick(name);
    else if (drillLevel === "province") {
      setSelectedCity(name);
      setSelectedCityAdcode("");
      setDrillLevel("city");
    }
  }, [drillLevel, handleProvinceClick]);

  const resetDrill = useCallback(() => {
    setDrillLevel("country");
    setSelectedProvince("");
    setSelectedCity("");
    setSelectedCityAdcode("");
  }, []);

  const goToProvince = useCallback(() => {
    setDrillLevel("province");
    setSelectedCity("");
    setSelectedCityAdcode("");
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">全国数据</h1>

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
          <button onClick={resetDrill} className={`${drillLevel === "country" ? "text-[#DC143C] font-bold" : "hover:text-[#DC143C]"} transition-colors`}>全国数据</button>
          {drillLevel !== "country" && (
            <>
              <ChevronRight size={12} />
              <button onClick={goToProvince} className={`${drillLevel === "province" ? "text-[#DC143C] font-bold" : "hover:text-[#DC143C]"} transition-colors`}>{selectedProvince}</button>
            </>
          )}
          {drillLevel === "city" && (
            <>
              <ChevronRight size={12} />
              <span className="text-[#DC143C] font-bold">{selectedCity}</span>
            </>
          )}
          {drillLevel !== "country" && (
            <button onClick={resetDrill} className="ml-auto flex items-center gap-1 text-xs px-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors">
              <ArrowUpCircle size={14} /> 返回全国
            </button>
          )}
        </div>

        {/* Map + floating stats */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-800">
              {drillLevel === "country" ? "全国分布" : `${selectedProvince}${drillLevel === "city" ? ` - ${selectedCity}` : ""}`}
            </h2>
            <span className="text-sm text-gray-400">
              {drillLevel === "country" ? "点击省份下钻" : drillLevel === "province" ? "点击城市下钻" : ""}
            </span>
          </div>
          <div style={{ height: "500px", position: "relative" }}>
            <ChinaMap
              data={mapData}
              drillLevel={drillLevel}
              selectedProvince={selectedProvince}
              selectedCityAdcode={selectedCityAdcode}
              onProvinceClick={handleProvinceClick}
              onCityClick={handleCityClick}
            />
            {/* Floating stats cards */}
            <div className="absolute top-2 left-2 right-2 z-20 flex gap-2 pointer-events-none">
              {stats.map((item) => (
                <div key={item.label} className="flex-1 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm border border-gray-200/80 px-3 py-2 flex items-center gap-2 pointer-events-auto">
                  <div className={`w-7 h-7 rounded-md ${item.bg} flex items-center justify-center flex-shrink-0`}>
                    <item.icon className={`w-3.5 h-3.5 ${item.color}`} />
                  </div>
                  <div className="leading-tight">
                    <p className="text-lg font-bold text-gray-800">{item.value.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">{item.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Table - 10 rows with sticky header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-8">
          <div className="p-4 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-800">
              {drillLevel === "country" ? "各省数据" : drillLevel === "province" ? `${selectedProvince} - 各市数据` : `${selectedCity} - 各区数据`}
            </h2>
          </div>
          <div className="overflow-y-auto" style={{ maxHeight: "280px" }}>
            <table className="w-full text-sm relative">
              <thead className="sticky top-0 z-10">
                <tr className="bg-gray-50 text-gray-600" style={{ position: "sticky", top: 0 }}>
                  <th className="text-left px-4 py-3 font-medium bg-gray-50">{(drillLevel === "country" ? "省/市/县" : drillLevel === "province" ? "城市" : "区县")}</th>
                  <th className="text-right px-4 py-3 font-medium bg-gray-50">累计失联</th>
                  <th className="text-right px-4 py-3 font-medium bg-gray-50">现有失联</th>
                  <th className="text-right px-4 py-3 font-medium bg-gray-50">本月新增</th>
                  <th className="text-right px-4 py-3 font-medium bg-gray-50">圆满团聚</th>
                  <th className="text-right px-4 py-3 font-medium bg-gray-50">男</th>
                  <th className="text-right px-4 py-3 font-medium bg-gray-50">女</th>
                </tr>
              </thead>
              <tbody>
                {currentStats.map((s, i) => (
                  <tr
                    key={s.name}
                    onClick={() => handleRowClick(s.name)}
                    className={`${i % 2 === 0 ? "bg-white" : "bg-gray-50"} ${drillLevel !== "city" ? "cursor-pointer hover:bg-red-50 transition-colors" : ""}`}
                  >
                    <td className="px-4 py-3 text-gray-800 font-medium whitespace-nowrap">{s.name}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{s.totalMissing}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{s.activeMissing}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{s.monthlyNew}</td>
                    <td className="px-4 py-3 text-right text-red-600 font-medium">{s.reunited}</td>
                    <td className="px-4 py-3 text-right text-blue-600">{s.maleCount}</td>
                    <td className="px-4 py-3 text-right text-red-500">{s.femaleCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-8">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            {drillLevel === "country" ? "各省性别分布" : drillLevel === "province" ? `${selectedProvince} - 各市性别分布` : `${selectedCity} - 各区性别分布`}
          </h2>
          <div style={{ height: "400px" }}>
            <ReactECharts option={chartOption} style={{ height: "100%" }} />
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
