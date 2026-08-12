import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, Filter, Grid3x3, List as ListIcon } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PersonCard from "@/components/PersonCard";
import { api } from "@/api";
import type { MissingPerson } from "@/types";

const PROVINCES = [
  "全部","北京","天津","上海","重庆","河北","山西","辽宁","吉林","黑龙江",
  "江苏","浙江","安徽","福建","江西","山东","河南","湖北","湖南",
  "广东","海南","四川","贵州","云南","陕西","甘肃","青海","台湾",
  "内蒙古","广西","西藏","宁夏","新疆",
];

const REASONS = ["全部","走失","离家出走","被拐","失联","其他"];

export default function List() {
  const [searchParams] = useSearchParams();
  const [persons, setPersons] = useState<MissingPerson[]>([]);
  const [search, setSearch] = useState("");
  const [province, setProvince] = useState(searchParams.get("province") || "全部");
  const [gender, setGender] = useState("全部");
  const [reason, setReason] = useState("全部");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  useEffect(() => {
    api.getMissingPersons().then((all) => {
      setPersons(all.filter((p) => p.status === "approved"));
    });
  }, []);

  useEffect(() => {
    const p = searchParams.get("province");
    if (p) setProvince(p);
  }, [searchParams]);

  const filtered = useMemo(
    () =>
      persons.filter((p) => {
        if (search && !p.name.includes(search) && !p.systemId.includes(search) && !p.phone?.includes(search)) return false;
        if (province !== "全部" && p.province !== province) return false;
        if (gender !== "全部" && p.gender !== gender) return false;
        if (reason !== "全部" && p.missingReason !== reason) return false;
        return true;
      }),
    [persons, search, province, gender, reason]
  );

  return (
    <div className="min-h-screen bg-[var(--bg-color)]">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">寻人信息</h1>
          <p className="text-gray-500 mt-2">
            共 {filtered.length} 条记录
            {province !== "全部" && ` · ${province}`}
          </p>
        </div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="搜索姓名、编号、电话..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-10 pr-4"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <select
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                className="input-field min-w-[120px]"
              >
                {PROVINCES.map((p) => (
                  <option key={p} value={p}>{p === "全部" ? "全部省份" : p}</option>
                ))}
              </select>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="input-field min-w-[100px]"
              >
                <option value="全部">全部性别</option>
                <option value="male">男</option>
                <option value="female">女</option>
              </select>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="input-field min-w-[120px]"
              >
                {REASONS.map((r) => (
                  <option key={r} value={r}>{r === "全部" ? "全部原因" : r}</option>
                ))}
              </select>
              <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 ${viewMode === "grid" ? "bg-gray-100 text-gray-700" : "text-gray-400 hover:text-gray-600"}`}
                >
                  <Grid3x3 size={18} />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-2 ${viewMode === "list" ? "bg-gray-100 text-gray-700" : "text-gray-400 hover:text-gray-600"}`}
                >
                  <ListIcon size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        {filtered.length > 0 ? (
          viewMode === "grid" ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {filtered.map((p) => (
                <PersonCard key={p.id} person={p} />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((p) => (
                <PersonCard key={p.id} person={p} />
              ))}
            </div>
          )
        ) : (
          <div className="card text-center py-16">
            <Search size={48} className="mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500">没有找到匹配的寻人信息</p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
