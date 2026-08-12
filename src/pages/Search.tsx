import { useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Search as SearchIcon, MapPin, Eye, X } from "lucide-react";
import type { MissingPerson } from "@/types";

const PROVINCES = [
  "北京","天津","上海","重庆","河北","山西","辽宁","吉林","黑龙江",
  "江苏","浙江","安徽","福建","江西","山东","河南","湖北","湖南",
  "广东","海南","四川","贵州","云南","陕西","甘肃","青海","台湾",
  "内蒙古","广西","西藏","宁夏","新疆",
];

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
    const now = new Date();
    const currentYear = now.getFullYear();
    let year = 2016 + Math.floor(i * 13 % (currentYear - 2016 + 1));
    if (year > currentYear) year = currentYear;
    let month = Math.floor(i * 7 % 12) + 1;
    let day = Math.floor(i * 5 % 28) + 1;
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
      city: province,
      missingDate,
      missingReason: REASONS[i % REASONS.length],
      phone: `13800138${String(i).padStart(3, "0")}`,
      wechat: `wx${i}${name}`,
      homeAddress: `${province}某路${i % 100}号`,
      missingLocation: `${province}${["火车站","汽车站","商场","学校","医院","公园"][i % 6]}`,
      description: `身高：${90 + age * 8}cm\n体重：${15 + age * 2}kg`,
      image: `https://picsum.photos/seed/${i}/200/200`,
      createdAt: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}T10:00:00Z`,
      status,
    });
  }
  return persons.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

const statusMap: Record<string, { label: string; class: string }> = {
  pending: { label: "待审核", class: "bg-amber-100 text-amber-700 border-amber-200" },
  approved: { label: "已通过", class: "bg-green-100 text-green-700 border-green-200" },
  rejected: { label: "已拒绝", class: "bg-red-100 text-red-700 border-red-200" },
};

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const queryParam = searchParams.get("q") || "";
  const [query, setQuery] = useState(queryParam);
  const [selectedPerson, setSelectedPerson] = useState<MissingPerson | null>(null);

  const allPersons = useMemo(() => generateMockData(), []);

  const results = useMemo(() => {
    if (!queryParam.trim()) return [];
    const q = queryParam.trim().toLowerCase();
    return allPersons.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.systemId?.toLowerCase().includes(q) ||
        p.phone?.includes(q) ||
        p.province.includes(q) ||
        p.missingLocation?.includes(q)
    );
  }, [queryParam, allPersons]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="pt-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
              <SearchIcon size={24} className="text-[#DC143C]" />
              搜索结果
            </h1>
            <p className="text-sm text-gray-500">
              {queryParam ? `搜索 "${queryParam}" 找到 ${results.length} 条结果` : "请输入搜索关键词"}
            </p>
          </div>

          <div className="mb-6 relative max-w-2xl">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && query.trim()) {
                  window.location.href = `/search?q=${encodeURIComponent(query.trim())}`;
                }
              }}
              placeholder="输入姓名、编号、电话、省份搜索"
              className="w-full pl-10 pr-4 py-3 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] focus:border-transparent"
            />
          </div>

          {results.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <SearchIcon size={32} className="text-gray-300" />
              </div>
              <p className="text-gray-500">
                {queryParam ? `未找到与 "${queryParam}" 相关的结果` : "请输入搜索关键词"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {results.slice(0, 60).map((person) => {
                const status = statusMap[person.status] || statusMap.pending;
                return (
                  <div
                    key={person.id}
                    onClick={() => setSelectedPerson(person)}
                    className="bg-white rounded-xl shadow-sm overflow-hidden cursor-pointer hover:shadow-md transition-shadow group"
                  >
                    <div className="flex">
                      {person.image ? (
                        <img
                          src={person.image}
                          alt={person.name}
                          className="w-24 h-24 object-cover flex-shrink-0"
                        />
                      ) : (
                        <div className="w-24 h-24 bg-gray-100 flex items-center justify-center flex-shrink-0">
                          <Eye size={24} className="text-gray-300" />
                        </div>
                      )}
                      <div className="flex-1 p-3 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <h3 className="text-sm font-bold text-gray-800 truncate group-hover:text-[#DC143C] transition-colors">
                            {person.name}
                          </h3>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border flex-shrink-0 ${status.class}`}>
                            {status.label}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 space-y-0.5">
                          <div>{person.gender === "male" ? "男" : "女"} · {person.age}岁</div>
                          <div className="flex items-center gap-1">
                            <MapPin size={11} className="text-gray-400 flex-shrink-0" />
                            <span className="truncate">{person.province} {person.city}</span>
                          </div>
                          <div className="font-mono text-gray-400">{person.systemId}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {results.length > 60 && (
            <p className="text-center text-sm text-gray-400 mt-4">
              显示前 60 条结果，共 {results.length} 条。请细化搜索关键词查看更多。
            </p>
          )}
        </div>
      </div>
      <Footer />

      {selectedPerson && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedPerson(null)}
        >
          <div
            className="bg-white rounded-xl p-6 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-800">人员详情</h3>
              <button
                onClick={() => setSelectedPerson(null)}
                className="p-1 hover:bg-gray-100 rounded-lg text-gray-400"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex gap-4 mb-4">
              {selectedPerson.image && (
                <img
                  src={selectedPerson.image}
                  alt={selectedPerson.name}
                  className="w-20 h-20 rounded-lg object-cover"
                />
              )}
              <div className="flex-1">
                <h4 className="text-xl font-bold text-gray-800">{selectedPerson.name}</h4>
                <p className="text-sm text-gray-500">
                  {selectedPerson.gender === "male" ? "男" : "女"} · {selectedPerson.age}岁
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  编号：<span className="font-mono">{selectedPerson.systemId}</span>
                </p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <MapPin size={14} className="text-gray-400" />
                {selectedPerson.province} {selectedPerson.city}
              </div>
              <div className="text-gray-600">
                失联日期：{selectedPerson.missingDate}
              </div>
              <div className="text-gray-600">
                联系电话：{selectedPerson.phone}
              </div>
              {selectedPerson.description && (
                <div className="text-gray-600 whitespace-pre-wrap pt-2 border-t border-gray-100">
                  {selectedPerson.description}
                </div>
              )}
            </div>
            <Link
              to={`/detail/${selectedPerson.id}`}
              className="block text-center mt-4 py-2 bg-[#DC143C] text-white rounded-lg text-sm font-medium hover:bg-[#b01030] transition-colors"
            >
              查看完整详情
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}