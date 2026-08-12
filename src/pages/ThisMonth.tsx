import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, X, Share2, AlertCircle, Search, Filter, ZoomIn } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import type { MissingPerson, Clue } from "@/types";

const PROVINCES = ["北京","天津","上海","重庆","河北","山西","辽宁","吉林","黑龙江","江苏","浙江","安徽","福建","江西","山东","河南","湖北","湖南","广东","海南","四川","贵州","云南","陕西","甘肃","青海","台湾","内蒙古","广西","西藏","宁夏","新疆"];
const SURNAMES = ["王","李","张","刘","陈","杨","赵","黄","周","吴","徐","孙","胡","朱","高","林","何","郭","马","罗"];
const MALE_NAMES = ["伟","强","磊","军","勇","杰","涛","明","超","平","刚","健","峰","辉","鹏","飞","斌","华","志","斌"];
const FEMALE_NAMES = ["芳","娟","敏","静","丽","霞","秀","英","华","燕","萍","玲","红","玉","彩","琳","雪","婷","佳","琪"];
const REASONS = ["走失","离家出走","被拐","失联","其他"];
const PROVINCE_SHORT_TO_FULL: Record<string, string> = {"北京":"北京市","天津":"天津市","上海":"上海市","重庆":"重庆市","河北":"河北省","山西":"山西省","辽宁":"辽宁省","吉林":"吉林省","黑龙江":"黑龙江省","江苏":"江苏省","浙江":"浙江省","安徽":"安徽省","福建":"福建省","江西":"江西省","山东":"山东省","河南":"河南省","湖北":"湖北省","湖南":"湖南省","广东":"广东省","海南":"海南省","四川":"四川省","贵州":"贵州省","云南":"云南省","陕西":"陕西省","甘肃":"甘肃省","青海":"青海省","台湾":"台湾省","内蒙古":"内蒙古自治区","广西":"广西壮族自治区","西藏":"西藏自治区","宁夏":"宁夏回族自治区","新疆":"新疆维吾尔自治区"};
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
const DISTRICTS_BY_CITY: Record<string, string[]> = {
  "东城区": ["东华门","景山","交道口","安定门"],
  "西城区": ["西长安街","新街口","月坛","展览路"],
  "朝阳区": ["建外","朝外","呼家楼","三里屯"],
  "海淀区": ["中关村","海淀","清华园","燕园"],
  "浦东新区": ["陆家嘴","张江","金桥","外高桥"],
  "南京": ["玄武","秦淮","建邺","鼓楼"],
  "杭州": ["上城","下城","江干","西湖"],
  "成都": ["锦江","青羊","金牛","武侯"],
  "广州": ["荔湾","越秀","海珠","天河"],
  "深圳": ["罗湖","福田","南山","宝安"],
};
const AGE_RANGES = [
  { label: "全部", min: 0, max: 200 },
  { label: "1-10岁", min: 1, max: 10 },
  { label: "11-20岁", min: 11, max: 20 },
  { label: "21-30岁", min: 21, max: 30 },
  { label: "31-40岁", min: 31, max: 40 },
  { label: "41-50岁", min: 41, max: 50 },
  { label: "51-60岁", min: 51, max: 60 },
  { label: "61岁以上", min: 61, max: 200 },
];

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

const mockClues: Clue[] = [
  { id: "1", personId: "1", content: "在XX商场看到过，穿着红色上衣", date: "2024-03-15", location: "XX商场", createdAt: "2024-03-15T10:00:00Z", userId: "u1", userName: "热心市民" },
  { id: "2", personId: "1", content: "在XX公园附近出现过", date: "2024-04-02", location: "XX公园", createdAt: "2024-04-02T10:00:00Z", userId: "u2", userName: "王先生" },
  { id: "3", personId: "2", content: "3月20日在火车站看到过", date: "2024-03-20", location: "火车站", createdAt: "2024-03-20T10:00:00Z", userId: "u3", userName: "李女士" },
];

function computeDuration(missingDate: string): string {
  const start = new Date(missingDate);
  const now = new Date();
  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  let days = now.getDate() - start.getDate();
  if (days < 0) { months--; days += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
  if (months < 0) { years--; months += 12; }
  const parts: string[] = [];
  if (years > 0) parts.push(`${years}年`);
  if (months > 0) parts.push(`${months}月`);
  if (days > 0) parts.push(`${days}日`);
  return parts.length > 0 ? parts.join("") : "不足1日";
}

function PersonCard({ person, onClick }: { person: MissingPerson; onClick: () => void }) {
  const isMale = person.gender === "male";
  return (
    <button onClick={onClick} className="flex flex-col items-center cursor-pointer hover:opacity-80 transition-opacity">
      <div className="relative w-20 h-20">
        <div className={`w-full h-full rounded-full overflow-hidden border-2 ${isMale ? "border-blue-500" : "border-red-500"}`}>
          <img src={person.image || `https://picsum.photos/seed/${person.id}/100/100`} alt={person.name} className="w-full h-full object-cover" />
        </div>
        <div className={`absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 border-white ${isMale ? "bg-blue-500 text-white" : "bg-red-500 text-white"}`}>
          {isMale ? "♂" : "♀"}
        </div>
      </div>
      <div className="mt-1.5 text-center text-xs text-gray-700 leading-tight">
        <div>{person.city || person.province}</div>
        <div className="font-medium text-sm">{person.name}</div>
      </div>
    </button>
  );
}

export default function ThisMonth() {
  const persons = useMemo(() => generateMockData(), []);
  const approved = useMemo(() => persons.filter((p) => p.status === "approved"), [persons]);
  const PAGE_SIZE = 32;

  const [gender, setGender] = useState("全部");
  const [province, setProvince] = useState("全部");
  const [city, setCity] = useState("全部");
  const [district, setDistrict] = useState("全部");
  const [ageRangeIdx, setAgeRangeIdx] = useState(0);
  const [page, setPage] = useState(1);
  const [selectedPerson, setSelectedPerson] = useState<MissingPerson | null>(null);
  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const citiesForProvince = useMemo(() => {
    if (province === "全部") return [];
    const full = PROVINCE_SHORT_TO_FULL[province] || province;
    return PROVINCE_CITIES[full] || [];
  }, [province]);

  const districtsForCity = useMemo(() => {
    if (city === "全部") return [];
    return DISTRICTS_BY_CITY[city] || [];
  }, [city]);

  const filtered = useMemo(() => {
    return approved.filter((p) => {
      if (gender !== "全部" && p.gender !== gender) return false;
      if (province !== "全部" && p.province !== province) return false;
      if (city !== "全部" && p.city !== city) return false;
      if (district !== "全部") return false;
      const range = AGE_RANGES[ageRangeIdx];
      if (range && (p.age < range.min || p.age > range.max)) return false;
      return true;
    });
  }, [approved, gender, province, city, district, ageRangeIdx]);

  const maxPage = Math.min(Math.ceil(filtered.length / PAGE_SIZE), 10);
  const currentPage = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const handleProvinceChange = (val: string) => {
    setProvince(val);
    setCity("全部");
    setDistrict("全部");
  };

  const handleCityChange = (val: string) => {
    setCity(val);
    setDistrict("全部");
  };

  return (
    <div className="min-h-screen bg-[var(--bg-color)]">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
              <AlertCircle className="text-[#DC143C]" size={28} />
              本月新增
            </h1>
            <p className="text-gray-500 mt-1">共 {filtered.length} 条记录</p>
          </div>
          <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-sm text-gray-700">
            <Filter size={16} />
            筛选
          </button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="card mb-6 p-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">性别</label>
                <select value={gender} onChange={(e) => { setGender(e.target.value); setPage(1); }} className="input-field text-sm w-full">
                  <option value="全部">全部</option>
                  <option value="male">男</option>
                  <option value="female">女</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">省份</label>
                <select value={province} onChange={(e) => { handleProvinceChange(e.target.value); setPage(1); }} className="input-field text-sm w-full">
                  <option value="全部">全部省份</option>
                  {PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">城市</label>
                <select value={city} onChange={(e) => { handleCityChange(e.target.value); setPage(1); }} className="input-field text-sm w-full" disabled={province === "全部"}>
                  <option value="全部">全部城市</option>
                  {citiesForProvince.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">区县</label>
                <select value={district} onChange={(e) => { setDistrict(e.target.value); setPage(1); }} className="input-field text-sm w-full" disabled={city === "全部"}>
                  <option value="全部">全部区县</option>
                  {districtsForCity.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">年龄范围</label>
                <select value={ageRangeIdx} onChange={(e) => { setAgeRangeIdx(Number(e.target.value)); setPage(1); }} className="input-field text-sm w-full">
                  {AGE_RANGES.map((r, i) => <option key={i} value={i}>{r.label}</option>)}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Search hint */}
        {!showFilters && (
          <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
            <Search size={14} />
            <span>点击"筛选"按钮展开筛选条件</span>
          </div>
        )}

        {/* Person Grid */}
        {currentPage.length > 0 ? (
          <>
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-4">
              {currentPage.map((p) => (
                <PersonCard key={p.id} person={p} onClick={() => setSelectedPerson(p)} />
              ))}
            </div>

            {/* Pagination */}
            {maxPage > 1 && (
              <div className="flex justify-center items-center mt-8 gap-1.5">
                <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="p-1.5 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                  <ChevronLeft size={16} className="text-gray-600" />
                </button>
                {Array.from({ length: maxPage }, (_, i) => i + 1).map((p) => (
                  <button key={p} onClick={() => setPage(p)} className={`w-8 h-8 rounded-full text-sm font-medium transition-colors ${p === page ? "bg-[#DC143C] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
                    {p}
                  </button>
                ))}
                <button onClick={() => setPage(Math.min(maxPage, page + 1))} disabled={page === maxPage} className="p-1.5 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                  <ChevronRight size={16} className="text-gray-600" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="card text-center py-16">
            <Search size={48} className="mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500">暂无匹配的寻人信息</p>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedPerson && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedPerson(null)}>
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="border-[8px] border-[#DC143C] rounded-lg p-4 relative">
              <button onClick={() => setSelectedPerson(null)} className="absolute top-4 right-4 w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center text-gray-600 transition-colors z-10">
                <X size={16} />
              </button>
              <div className="flex flex-col md:flex-row gap-4">
                {/* Photo */}
                <div className="w-full md:w-1/3">
                  <div className="aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden relative group cursor-pointer" onClick={() => setZoomImage(selectedPerson.image || null)}>
                    <img src={selectedPerson.image || `https://picsum.photos/seed/${selectedPerson.id}/200/300`} alt={selectedPerson.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                      <ZoomIn size={24} className="text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div>
                </div>
                {/* Info Table */}
                <div className="w-full md:w-2/3">
                  <table className="w-full text-sm">
                    <tbody>
                      <tr className="border-b border-gray-100">
                        <td className="py-2 text-gray-500 w-24 whitespace-nowrap">系统编号</td>
                        <td className="py-2 font-bold">{selectedPerson.systemId || "-"}</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="py-2 text-gray-500">姓名</td>
                        <td className="py-2 font-bold text-[#DC143C]">{selectedPerson.name}</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="py-2 text-gray-500">性别</td>
                        <td className="py-2">{selectedPerson.gender === "male" ? "男 ♂" : "女 ♀"}</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="py-2 text-gray-500">年龄</td>
                        <td className="py-2">{selectedPerson.age}岁</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="py-2 text-gray-500">身份证号</td>
                        <td className="py-2">{selectedPerson.idCard ? selectedPerson.idCard.slice(0, -4) + "****" : "-"}</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="py-2 text-gray-500">失联时间</td>
                        <td className="py-2">{selectedPerson.missingDate || "-"}</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="py-2 text-gray-500">失联时长</td>
                        <td className="py-2 font-bold text-[#DC143C]">{selectedPerson.missingDate ? computeDuration(selectedPerson.missingDate) : "-"}</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="py-2 text-gray-500">身高参考</td>
                        <td className="py-2">{selectedPerson.height || "-"}</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="py-2 text-gray-500">大致体重</td>
                        <td className="py-2">{selectedPerson.weight || "-"}</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="py-2 text-gray-500">微信</td>
                        <td className="py-2">{selectedPerson.wechat || "-"}</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="py-2 text-gray-500">QQ</td>
                        <td className="py-2">{selectedPerson.qq || "-"}</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="py-2 text-gray-500">电话</td>
                        <td className="py-2">{selectedPerson.phone || "-"}</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="py-2 text-gray-500">家庭地址</td>
                        <td className="py-2">{selectedPerson.homeAddress || "-"}</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="py-2 text-gray-500">失联地址</td>
                        <td className="py-2">{selectedPerson.missingLocation || "-"}</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="py-2 text-gray-500">失联原因</td>
                        <td className="py-2">{selectedPerson.missingReason || "-"}</td>
                      </tr>
                      <tr>
                        <td className="py-2 text-gray-500 align-top">详情描述</td>
                        <td className="py-2 whitespace-pre-wrap">{selectedPerson.description || "-"}</td>
                      </tr>
                    </tbody>
                  </table>

                  {/* Action Buttons */}
                  <div className="flex gap-3 mt-4">
                    <button className="flex-1 px-4 py-2 bg-[#DC143C] text-white text-sm rounded hover:bg-[#b01030] transition-colors flex items-center justify-center gap-2">
                      <AlertCircle size={16} />
                      提供线索
                    </button>
                    <button className="flex-1 px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
                      <Share2 size={16} />
                      分享
                    </button>
                  </div>

                  {/* Clue List */}
                  <div className="mt-4">
                    <h4 className="text-sm font-bold text-gray-700 mb-2">相关线索</h4>
                    <div className="space-y-2">
                      {mockClues.filter((c) => c.personId === selectedPerson.id).length > 0 ? (
                        mockClues.filter((c) => c.personId === selectedPerson.id).map((clue) => (
                          <div key={clue.id} className="bg-gray-50 rounded p-3 text-sm">
                            <div className="flex items-start gap-2">
                              <AlertCircle size={14} className="text-gray-400 mt-0.5 shrink-0" />
                              <div>
                                <p className="text-gray-700">{clue.content}</p>
                                <p className="text-xs text-gray-400 mt-1">{clue.date} · {clue.userName}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-gray-400">暂无相关线索</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Image Zoom Overlay */}
      {zoomImage && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60] p-4 cursor-pointer" onClick={() => setZoomImage(null)}>
          <img src={zoomImage} alt="放大照片" className="max-w-full max-h-full object-contain" />
          <button onClick={() => setZoomImage(null)} className="absolute top-4 right-4 w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-colors">
            <X size={20} />
          </button>
        </div>
      )}

      <Footer />
    </div>
  );
}
