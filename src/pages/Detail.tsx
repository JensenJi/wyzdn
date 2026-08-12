import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, MapPin, Calendar, Phone, User, Heart, Share2 } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { api } from "@/api";
import type { MissingPerson } from "@/types";

export default function Detail() {
  const { id } = useParams<{ id: string }>();
  const [person, setPerson] = useState<MissingPerson | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.getPersonDetail(id).then((p) => {
      setPerson(p);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-color)]">
        <Header />
        <div className="flex items-center justify-center h-64 pt-16">
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  if (!person) {
    return (
      <div className="min-h-screen bg-[var(--bg-color)]">
        <Header />
        <div className="max-w-3xl mx-auto px-4 py-24 text-center">
          <p className="text-gray-500">未找到该寻人信息</p>
          <Link to="/list" className="btn-primary inline-block mt-4">返回列表</Link>
        </div>
        <Footer />
      </div>
    );
  }

  const statusColors: Record<string, string> = {
    pending: "text-amber-600 bg-amber-100",
    approved: "text-green-600 bg-green-100",
    rejected: "text-red-600 bg-red-100",
  };
  const statusLabels: Record<string, string> = {
    pending: "待审核",
    approved: "已通过",
    rejected: "已拒绝",
  };

  return (
    <div className="min-h-screen bg-[var(--bg-color)]">
      <Header />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <Link
          to="/list"
          className="inline-flex items-center text-gray-500 hover:text-gray-700 mb-6 transition-colors"
        >
          <ArrowLeft size={18} className="mr-1" /> 返回列表
        </Link>

        <div className="card">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="w-full md:w-48 flex-shrink-0">
              <img
                src={person.image || `https://picsum.photos/seed/${person.id}/300/400`}
                alt={person.name}
                className="w-full aspect-[3/4] object-cover rounded-lg"
              />
            </div>
            <div className="flex-1 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-800">{person.name}</h1>
                  <p className="text-sm text-gray-500 font-mono mt-1">编号: {person.systemId}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[person.status]}`}>
                  {statusLabels[person.status]}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-400">性别/年龄</p>
                  <p className="font-medium">{person.gender === "male" ? "男" : "女"} / {person.age}岁</p>
                </div>
                <div>
                  <p className="text-gray-400">身份证号</p>
                  <p className="font-mono text-sm">{person.idCard}</p>
                </div>
                <div>
                  <p className="text-gray-400">失联日期</p>
                  <p className="font-medium">{person.missingDate}</p>
                </div>
                <div>
                  <p className="text-gray-400">失联原因</p>
                  <p className="font-medium text-[var(--primary-color)]">{person.missingReason}</p>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4 space-y-3 text-sm">
                {person.missingLocation && (
                  <div className="flex items-start gap-2">
                    <MapPin size={16} className="text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-gray-400 text-xs">失联地点</p>
                      <p className="text-gray-700">{person.missingLocation}</p>
                    </div>
                  </div>
                )}
                {person.homeAddress && (
                  <div className="flex items-start gap-2">
                    <MapPin size={16} className="text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-gray-400 text-xs">家庭地址</p>
                      <p className="text-gray-700">{person.homeAddress}</p>
                    </div>
                  </div>
                )}
                {person.phone && (
                  <div className="flex items-start gap-2">
                    <Phone size={16} className="text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-gray-400 text-xs">联系电话</p>
                      <p className="text-gray-700">{person.phone}</p>
                    </div>
                  </div>
                )}
              </div>

              {person.description && (
                <div className="border-t border-gray-100 pt-4">
                  <p className="text-sm text-gray-400 mb-2">详细描述</p>
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{person.description}</p>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-3 mt-6 pt-4 border-t border-gray-100">
            <button className="flex-1 btn-primary flex items-center justify-center gap-2">
              <Heart size={16} /> 提供线索
            </button>
            <button className="flex-1 btn-secondary flex items-center justify-center gap-2">
              <Share2 size={16} /> 分享转发
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
