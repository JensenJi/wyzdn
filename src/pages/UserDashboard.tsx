import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardCheck,
  Heart,
  MessageCircle,
  Share2,
  Settings,
  LogOut,
  Bookmark,
  Eye,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChangePassword from "@/components/ChangePassword";
import {
  api,
  getCurrentUser,
  isLoggedIn,
  isAdmin,
  logout,
  ROLE_LABELS,
  PROVINCES,
} from "@/api";
import type { MissingPerson } from "@/types";

type MyTab = "published" | "favorites" | "messages" | "settings";

interface UserMessage {
  id: string;
  personId: string;
  personName: string;
  content: string;
  createdAt: string;
}

const FAVORITES_KEY = "wyzdn_user_favorites";
const MESSAGES_KEY = "wyzdn_user_messages";

const statusMap: Record<string, { label: string; class: string }> = {
  pending: { label: "待审核", class: "bg-amber-100 text-amber-700 border-amber-200" },
  approved: { label: "已通过", class: "bg-green-100 text-green-700 border-green-200" },
  rejected: { label: "已拒绝", class: "bg-red-100 text-red-700 border-red-200" },
};

const tabs: { key: MyTab; label: string; icon: typeof ClipboardCheck }[] = [
  { key: "published", label: "我的发布", icon: ClipboardCheck },
  { key: "favorites", label: "我的收藏", icon: Bookmark },
  { key: "messages", label: "我的留言", icon: MessageCircle },
  { key: "settings", label: "账号设置", icon: Settings },
];

function getFavorites(): string[] {
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
  } catch {
    return [];
  }
}

function getMessages(): UserMessage[] {
  try {
    return JSON.parse(localStorage.getItem(MESSAGES_KEY) || "[]");
  } catch {
    return [];
  }
}

export default function UserDashboard() {
  const navigate = useNavigate();
  const [authChecked, setAuthChecked] = useState(false);
  const [myTab, setMyTab] = useState<MyTab>("published");
  const [persons, setPersons] = useState<MissingPerson[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [messages, setMessages] = useState<UserMessage[]>([]);
  const [loading, setLoading] = useState(false);

  // --- Auth check on mount ---
  useEffect(() => {
    if (!isLoggedIn()) {
      navigate("/login", { replace: true });
      return;
    }
    if (isAdmin()) {
      navigate("/admin", { replace: true });
      return;
    }
    setAuthChecked(true);
  }, [navigate]);

  // --- Load all persons ---
  const loadPersons = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getMissingPersons();
      setPersons(Array.isArray(data) ? data : []);
    } catch {
      setPersons([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authChecked) return;
    loadPersons();
    setFavorites(getFavorites());
    setMessages(getMessages());
  }, [authChecked, loadPersons]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const handleChangePasswordSuccess = () => {
    logout();
    navigate("/login", { replace: true });
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[var(--bg-color)] flex items-center justify-center">
        <div className="text-gray-400">加载中...</div>
      </div>
    );
  }

  const currentUser = getCurrentUser();
  if (!currentUser) {
    // Defensive: should not happen after auth check, but guard anyway
    return null;
  }

  // --- Filtered data ---
  // 前端-only 模式：MissingPerson 没有 author 字段，此处将全部人员作为模拟数据展示
  const publishedPersons = persons;
  const favoritePersons = persons.filter((p) => favorites.includes(p.id));

  return (
    <div className="min-h-screen bg-[var(--bg-color)]">
      <Header />

      {/* Sidebar (desktop) */}
      <aside className="hidden md:flex fixed left-0 top-14 sm:top-16 bottom-0 w-64 bg-gray-800 text-white flex-col z-40">
        <div className="px-5 py-5 border-b border-gray-700">
          <div className="flex items-center gap-2 text-gray-300 text-xs uppercase tracking-wider">
            <LayoutDashboard size={16} />
            <span>用户工作台</span>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = myTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setMyTab(tab.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#DC143C] text-white"
                    : "text-gray-300 hover:bg-gray-700"
                }`}
              >
                <Icon size={18} />
                {tab.label}
              </button>
            );
          })}
        </nav>
        <div className="px-3 py-4 border-t border-gray-700">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-gray-300 hover:bg-gray-700 transition-colors"
          >
            <LogOut size={18} />
            退出登录
          </button>
        </div>
      </aside>

      {/* Main content area */}
      <div className="md:ml-64 pt-14 sm:pt-16 min-h-screen flex flex-col">
        <main className="flex-1 p-4 sm:p-8">
          {/* Profile header */}
          <div className="bg-white rounded-xl shadow-sm p-5 sm:p-6 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-[#DC143C] rounded-full flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                {currentUser.username.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-lg sm:text-xl font-bold text-gray-800">
                    {currentUser.username}
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-50 text-[#DC143C] border border-red-100">
                    <ShieldCheck size={12} />
                    {ROLE_LABELS[currentUser.role] || "用户"}
                  </span>
                </div>
                <div className="text-sm text-gray-500 mt-1 flex items-center gap-3 flex-wrap">
                  <span>{currentUser.email}</span>
                  {currentUser.role === "local_admin" && currentUser.region && (
                    <span className="inline-flex items-center gap-1 text-gray-600">
                      <MapPin size={12} />
                      负责区域：{currentUser.region}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex-shrink-0"
            >
              <LogOut size={16} />
              退出登录
            </button>
          </div>

          {/* Mobile horizontal tab bar */}
          <div className="md:hidden mb-6 -mx-4 sm:-mx-8 px-4 sm:px-8">
            <div className="flex gap-2 overflow-x-auto pb-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = myTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setMyTab(tab.key)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                      active
                        ? "bg-[#DC143C] text-white"
                        : "bg-white text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <Icon size={16} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab content */}
          <div className="max-w-4xl">
            {/* Tab 1 - 我的发布 */}
            {myTab === "published" && (
              <div>
                <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <ClipboardCheck size={20} className="text-[#DC143C]" />
                  我的发布
                </h2>
                {loading ? (
                  <div className="bg-white rounded-xl shadow-sm p-12 text-center text-gray-400">
                    加载中...
                  </div>
                ) : publishedPersons.length === 0 ? (
                  <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <ClipboardCheck size={32} className="text-gray-300" />
                    </div>
                    <p className="text-gray-500 mb-4">您还没有发布过寻人信息</p>
                    <button
                      onClick={() => navigate("/publish")}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#DC143C] text-white text-sm font-medium rounded-lg hover:bg-[#b01030] transition-colors"
                    >
                      去发布
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {publishedPersons.map((person) => (
                      <PersonCard
                        key={person.id}
                        person={person}
                        onNavigate={() => navigate(`/detail/${person.id}`)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 2 - 我的收藏 */}
            {myTab === "favorites" && (
              <div>
                <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Bookmark size={20} className="text-[#DC143C]" />
                  我的收藏
                </h2>
                {loading ? (
                  <div className="bg-white rounded-xl shadow-sm p-12 text-center text-gray-400">
                    加载中...
                  </div>
                ) : favoritePersons.length === 0 ? (
                  <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Heart size={32} className="text-gray-300" />
                    </div>
                    <p className="text-gray-500">还没有收藏任何寻人信息</p>
                    <p className="text-gray-400 text-sm mt-1">
                      在详情页点击收藏即可在此查看
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {favoritePersons.map((person) => (
                      <PersonCard
                        key={person.id}
                        person={person}
                        onNavigate={() => navigate(`/detail/${person.id}`)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 3 - 我的留言 */}
            {myTab === "messages" && (
              <div>
                <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <MessageCircle size={20} className="text-[#DC143C]" />
                  我的留言
                </h2>
                {messages.length === 0 ? (
                  <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <MessageCircle size={32} className="text-gray-300" />
                    </div>
                    <p className="text-gray-500">您还没有留言记录</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className="bg-white rounded-xl shadow-sm p-4 sm:p-5"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700">
                            {msg.personName || "未关联人员"}
                          </span>
                          <span className="text-xs text-gray-400">
                            {new Date(msg.createdAt).toLocaleString("zh-CN")}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 whitespace-pre-wrap">
                          {msg.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 4 - 账号设置 */}
            {myTab === "settings" && (
              <div>
                <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Settings size={20} className="text-[#DC143C]" />
                  账号设置
                </h2>
                <div className="space-y-6">
                  {/* Profile info */}
                  <div className="bg-white rounded-xl shadow-sm p-5 sm:p-6">
                    <h3 className="text-base font-bold text-gray-800 mb-4">
                      个人信息
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">
                          用户名
                        </label>
                        <div className="text-sm text-gray-800 font-medium">
                          {currentUser.username}
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">
                          邮箱
                        </label>
                        <div className="text-sm text-gray-800 font-medium">
                          {currentUser.email}
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">
                          角色
                        </label>
                        <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-50 text-[#DC143C] border border-red-100">
                          <ShieldCheck size={12} />
                          {ROLE_LABELS[currentUser.role] || "用户"}
                        </div>
                      </div>
                      {currentUser.role === "local_admin" && (
                        <div>
                          <label className="block text-xs text-gray-400 mb-1">
                            负责区域
                          </label>
                          <div className="text-sm text-gray-800 font-medium inline-flex items-center gap-1">
                            <MapPin size={14} className="text-gray-400" />
                            {currentUser.region || "未分配"}
                          </div>
                        </div>
                      )}
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">
                          注册时间
                        </label>
                        <div className="text-sm text-gray-800 font-medium">
                          {currentUser.createdAt
                            ? new Date(currentUser.createdAt).toLocaleDateString(
                                "zh-CN"
                              )
                            : "未知"}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Change password */}
                  <ChangePassword onSuccess={handleChangePasswordSuccess} />
                </div>
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}

// --- Person card component ---
interface PersonCardProps {
  person: MissingPerson;
  onNavigate: () => void;
}

function PersonCard({ person, onNavigate }: PersonCardProps) {
  const status = statusMap[person.status] || statusMap.pending;
  return (
    <div
      onClick={onNavigate}
      className="bg-white rounded-xl shadow-sm overflow-hidden cursor-pointer hover:shadow-md transition-shadow group"
    >
      <div className="flex">
        {person.image ? (
          <img
            src={person.image}
            alt={person.name}
            className="w-24 h-24 sm:w-28 sm:h-28 object-cover flex-shrink-0"
          />
        ) : (
          <div className="w-24 h-24 sm:w-28 sm:h-28 bg-gray-100 flex items-center justify-center flex-shrink-0">
            <Eye size={24} className="text-gray-300" />
          </div>
        )}
        <div className="flex-1 p-3 sm:p-4 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="text-sm sm:text-base font-bold text-gray-800 truncate group-hover:text-[#DC143C] transition-colors">
              {person.name}
            </h3>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border flex-shrink-0 ${status.class}`}
            >
              {status.label}
            </span>
          </div>
          <div className="text-xs text-gray-500 space-y-0.5">
            <div className="flex items-center gap-1">
              <span>
                {person.gender === "male" ? "男" : "女"} · {person.age}岁
              </span>
            </div>
            <div className="flex items-center gap-1 truncate">
              <MapPin size={11} className="text-gray-400 flex-shrink-0" />
              <span className="truncate">
                {person.province}
                {person.city ? ` ${person.city}` : ""}
              </span>
            </div>
            <div className="flex items-center gap-3 pt-1">
              <span className="inline-flex items-center gap-1 text-gray-400">
                <Eye size={11} />
                {person.concernCount || 0}
              </span>
              <span className="inline-flex items-center gap-1 text-gray-400">
                <Share2 size={11} />
                {person.shareCount || 0}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
