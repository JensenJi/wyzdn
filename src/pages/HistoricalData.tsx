import { useMemo, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ReactECharts from "echarts-for-react";
import type { MissingPerson } from "@/types";

const PROVINCES = [
  "北京","天津","上海","重庆","河北","山西","辽宁","吉林","黑龙江",
  "江苏","浙江","安徽","福建","江西","山东","河南","湖北","湖南",
  "广东","海南","四川","贵州","云南","陕西","甘肃","青海","台湾",
  "内蒙古","广西","西藏","宁夏","新疆",
];

const PROVINCE_SHORT_TO_FULL: Record<string, string> = {
  "北京": "北京市","天津":"天津市","上海":"上海市","重庆":"重庆市",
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

export default function HistoricalData() {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const persons = useMemo(() => generateMockData(), []);

  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const result: number[] = [];
    for (let y = 2016; y <= currentYear; y++) {
      result.push(y);
    }
    return result;
  }, []);

  const yearlyData = useMemo(() => {
    const maleMap = new Map<number, number>();
    const femaleMap = new Map<number, number>();
    for (const year of years) {
      maleMap.set(year, 0);
      femaleMap.set(year, 0);
    }
    for (const p of persons) {
      const year = new Date(p.createdAt).getFullYear();
      if (maleMap.has(year)) {
        if (p.gender === "male") maleMap.set(year, maleMap.get(year)! + 1);
        else femaleMap.set(year, femaleMap.get(year)! + 1);
      }
    }
    return years.map((year) => ({
      year,
      male: maleMap.get(year)!,
      female: femaleMap.get(year)!,
    }));
  }, [persons, years]);

  const barData = useMemo(() => {
    const maleMap = new Map<string, number>();
    const femaleMap = new Map<string, number>();
    for (const name of PROVINCES) {
      maleMap.set(name, 0);
      femaleMap.set(name, 0);
    }
    for (const p of persons) {
      const year = new Date(p.createdAt).getFullYear();
      if (year !== selectedYear) continue;
      if (maleMap.has(p.province)) {
        if (p.gender === "male") maleMap.set(p.province, maleMap.get(p.province)! + 1);
        else femaleMap.set(p.province, femaleMap.get(p.province)! + 1);
      }
    }
    return PROVINCES.map((name) => ({
      province: name,
      male: maleMap.get(name)!,
      female: femaleMap.get(name)!,
    })).sort((a, b) => (b.male + b.female) - (a.male + a.female));
  }, [persons, selectedYear]);

  const lineOption = useMemo(() => ({
    tooltip: { trigger: "axis" as const },
    legend: { data: ["男性", "女性"], bottom: 0 },
    grid: { left: "3%", right: "4%", bottom: "15%", containLabel: true },
    xAxis: {
      type: "category" as const,
      data: yearlyData.map((d) => String(d.year)),
      name: "年份",
    },
    yAxis: {
      type: "value" as const,
      name: "人数",
    },
    series: [
      {
        name: "男性",
        type: "line",
        data: yearlyData.map((d) => d.male),
        itemStyle: { color: "#3B82F6" },
        smooth: true,
        label: { show: true, position: "top", fontSize: 11, fontWeight: "bold" },
      },
      {
        name: "女性",
        type: "line",
        data: yearlyData.map((d) => d.female),
        itemStyle: { color: "#DC143C" },
        smooth: true,
        label: { show: true, position: "top", fontSize: 11, fontWeight: "bold" },
      },
    ],
  }), [yearlyData]);

  const barOption = useMemo(() => ({
    tooltip: { trigger: "axis" as const },
    legend: { data: ["男性", "女性"], bottom: 0 },
    grid: { left: "3%", right: "4%", bottom: "20%", containLabel: true },
    xAxis: {
      type: "category" as const,
      data: barData.map((d) => d.province),
      axisLabel: { rotate: 45, fontSize: 11 },
    },
    yAxis: {
      type: "value" as const,
      name: "人数",
    },
    dataZoom: [
      { type: "slider" as const, start: 0, end: 100 },
      { type: "inside" as const },
    ],
    series: [
      {
        name: "男性",
        type: "bar",
        barWidth: 15,
        data: barData.map((d) => d.male),
        itemStyle: { color: "#3B82F6" },
        label: { show: true, position: "top", fontSize: 10, color: "#999" },
      },
      {
        name: "女性",
        type: "bar",
        barWidth: 15,
        data: barData.map((d) => d.female),
        itemStyle: { color: "#DC143C" },
        label: { show: true, position: "top", fontSize: 10, color: "#999" },
      },
    ],
  }), [barData]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">历史数据</h1>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-8">
          <h2 className="text-lg font-bold text-gray-800 mb-4">年度趋势（按性别）</h2>
          <div style={{ height: 400 }}>
            <ReactECharts option={lineOption} style={{ height: "100%" }} />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-800">各省份数据</h2>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {years.map((y) => (
                <option key={y} value={y}>{y}年</option>
              ))}
            </select>
          </div>
          <div style={{ height: 400 }}>
            <ReactECharts option={barOption} style={{ height: "100%" }} />
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
