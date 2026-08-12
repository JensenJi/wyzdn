import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  User, Bell, Heart, Eye, MessageCircle, Settings, HelpCircle, ChevronRight, Shield,
  LogIn, LogOut, Crown, ShieldCheck, MapPin, LayoutDashboard,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getCurrentUser, isLoggedIn, isAdmin, isSuperAdmin, logout, ROLE_LABELS } from "@/api";
import ChangePassword from "@/components/ChangePassword";

const tabs = [
  { key: "notices", label: "系统通知", icon: Bell },
  { key: "clues", label: "我的线索", icon: Eye },
  { key: "following", label: "我的关注", icon: Heart },
  { key: "messages", label: "消息中心", icon: MessageCircle },
  { key: "settings", label: "帐号设置", icon: Settings },
  { key: "help", label: "帮助反馈", icon: HelpCircle },
];

const mockNotices = [
  { id: 1, text: "您发布的寻人信息已通过审核", time: "2026-07-05 14:30", unread: true },
  { id: 2, text: "有用户回复了您的线索", time: "2026-07-04 10:20", unread: true },
  { id: 3, text: "系统检测到与您寻人信息匹配的数据", time: "2026-07-03 09:00", unread: false },
];

export default function MyInfo() {
  const navigate = useNavigate();
  const [user, setUser] = useState(getCurrentUser());
  const [activeTab, setActiveTab] = useState("notices");
  const [hideInfo, setHideInfo] = useState(false);

  useEffect(() => { setUser(getCurrentUser()); }, []);

  const handleLogout = () => {
    if (confirm("确定要退出登录吗？")) {
      logout();
      setUser(null);
      navigate("/");
    }
  };

  const ActiveIcon = tabs.find(t => t.key === activeTab)?.icon || Bell;

  // Not logged in - show login/register prompt
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-[#DC143C] rounded-full flex items-center justify-center mx-auto mb-4">
              <LogIn size={36} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">用户中心</h1>
            <p className="text-gray-500 mt-2">登录后可管理个人信息、发布寻人信息</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <Link
              to="/login"
              className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors border-b border-gray-100"
            >
              <div className="w-10 h-10 bg-[#DC143C] rounded-full flex items-center justify-center">
                <LogIn size={20} className="text-white" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-800">登录</p>
                <p className="text-sm text-gray-400">已有账号，直接登录</p>
              </div>
              <ChevronRight size={18} className="text-gray-300" />
            </Link>

            <Link
              to="/register"
              className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors"
            >
              <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center">
                <User size={20} className="text-white" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-800">注册</p>
                <p className="text-sm text-gray-400">新用户，创建账号</p>
              </div>
              <ChevronRight size={18} className="text-gray-300" />
            </Link>
          </div>

          <div className="mt-6 p-4 bg-amber-50 rounded-lg">
            <p className="text-amber-700 text-sm">管理员请直接登录，系统会自动识别身份并跳转到管理后台</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Logged in - show profile and tabs
  const roleLabel = ROLE_LABELS[user.role] || "普通用户";
  const RoleIcon = user.role === "super_admin" ? Crown : isAdmin() ? ShieldCheck : MapPin;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="pt-16">
        {/* Profile Card */}
        <div className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
            <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold ${
                user.role === "super_admin" ? "bg-amber-500" : isAdmin() ? "bg-[#DC143C]" : "bg-gray-500"
              }`}>
                {(user.username || "U")[0].toUpperCase()}
              </div>
              <div>
                <h2 className="text-lg font-bold flex items-center gap-2">
                  {user.username || "用户"}
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                    user.role === "super_admin" ? "bg-amber-100 text-amber-700" :
                    isAdmin() ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-600"
                  }`}>
                    <RoleIcon size={12} />
                    {roleLabel}
                  </span>
                </h2>
                <p className="text-sm text-gray-500">{user.email}</p>
              </div>
              <div className="ml-auto flex items-center gap-3">
                {/* Admin shortcut */}
                {isAdmin() && (
                  <button
                    onClick={() => navigate("/admin")}
                    className="px-4 py-2 bg-amber-50 text-amber-700 rounded-lg text-sm font-medium hover:bg-amber-100 transition-colors flex items-center gap-1"
                  >
                    <ShieldCheck size={14} />
                    管理后台
                  </button>
                )}
                {/* Dashboard shortcut for non-admin users */}
                {!isAdmin() && (
                  <button
                    onClick={() => navigate("/dashboard")}
                    className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors flex items-center gap-1"
                  >
                    <LayoutDashboard size={14} />
                    工作台
                  </button>
                )}
                {/* Logout button */}
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors flex items-center gap-1"
                >
                  <LogOut size={14} />
                  退出登录
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex gap-6">
            {/* Sidebar */}
            <div className="hidden md:block w-56 flex-shrink-0">
              <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                {tabs.map(tab => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                        activeTab === tab.key
                          ? "bg-[#DC143C] text-white"
                          : "text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      <Icon size={18} />
                      {tab.label}
                      <ChevronRight size={14} className="ml-auto" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile tabs - vertical accordion style */}
            <div className="md:hidden w-full flex flex-col gap-2 pb-4">
              {tabs.map(tab => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.key;
                return (
                  <div key={tab.key} className="bg-white rounded-lg shadow-sm overflow-hidden">
                    <button
                      onClick={() => setActiveTab(tab.key)}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                        isActive
                          ? "bg-[#DC143C] text-white"
                          : "text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      <Icon size={18} />
                      <span className="flex-1 text-left">{tab.label}</span>
                      <ChevronRight size={14} className={`transition-transform ${isActive ? "rotate-90" : ""}`} />
                    </button>
                    {isActive && (
                      <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
                        {/* Inline content for mobile */}
                        {tab.key === "notices" && (
                          <div className="space-y-3">
                            {mockNotices.map(n => (
                              <div key={n.id} className={`p-3 rounded-lg ${n.unread ? "bg-red-50 border border-red-100" : "bg-white"}`}>
                                <div className="flex items-start gap-2">
                                  {n.unread && <span className="w-2 h-2 rounded-full bg-[#DC143C] mt-1.5 flex-shrink-0" />}
                                  <div>
                                    <p className="text-sm">{n.text}</p>
                                    <p className="text-xs text-gray-400 mt-1">{n.time}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                        {tab.key === "clues" && (
                          <div className="text-center py-8">
                            <Eye size={32} className="mx-auto mb-2 text-gray-300" />
                            <p className="text-gray-500 text-sm">暂无线索记录</p>
                          </div>
                        )}
                        {tab.key === "following" && (
                          <div className="text-center py-8">
                            <Heart size={32} className="mx-auto mb-2 text-gray-300" />
                            <p className="text-gray-500 text-sm">暂未关注任何人</p>
                          </div>
                        )}
                        {tab.key === "messages" && (
                          <div className="text-center py-8">
                            <MessageCircle size={32} className="mx-auto mb-2 text-gray-300" />
                            <p className="text-gray-500 text-sm">暂无消息</p>
                          </div>
                        )}
                        {tab.key === "settings" && (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between py-2 border-b border-gray-200">
                              <span className="text-sm">用户名</span>
                              <span className="text-sm text-gray-500">{user.username}</span>
                            </div>
                            <div className="flex items-center justify-between py-2 border-b border-gray-200">
                              <span className="text-sm">邮箱</span>
                              <span className="text-sm text-gray-500">{user.email}</span>
                            </div>
                            <div className="flex items-center justify-between py-2 border-b border-gray-200">
                              <span className="text-sm">身份角色</span>
                              <span className={`text-sm font-medium ${
                                user.role === "super_admin" ? "text-amber-600" : isAdmin() ? "text-red-600" : "text-gray-600"
                              }`}>{roleLabel}</span>
                            </div>
                            <div className="flex items-center justify-between py-2">
                              <span className="text-sm">隐藏身份信息</span>
                              <button
                                onClick={(e) => { e.stopPropagation(); setHideInfo(!hideInfo); }}
                                className={`w-10 h-5 rounded-full transition-colors ${
                                  hideInfo ? "bg-[#DC143C]" : "bg-gray-300"
                                } relative`}
                              >
                                <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                                  hideInfo ? "translate-x-5" : "translate-x-0.5"
                                }`} />
                              </button>
                            </div>
                          <div className="mt-4 pt-3 border-t border-gray-100">
                            <ChangePassword onSuccess={() => { logout(); navigate("/login"); }} />
                          </div>
                          </div>
                        )}
                        {tab.key === "help" && (
                          <div className="space-y-2">
                            {["如何发布寻人信息？", "如何修改已发布的信息？", "线索如何提交？", "如何联系管理员？"].map((q, i) => (
                              <button key={i} className="w-full text-left p-3 rounded-lg bg-white hover:bg-gray-100 transition-colors">
                                <div className="flex items-center justify-between">
                                  <span className="text-sm font-medium">{q}</span>
                                  <ChevronRight size={14} className="text-gray-400" />
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Content - desktop only, mobile shows inline */}
            <div className="flex-1 min-w-0 hidden md:block">
              <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-4">
                  <ActiveIcon size={20} className="text-[#DC143C]" />
                  <h3 className="text-lg font-bold">{tabs.find(t => t.key === activeTab)?.label}</h3>
                </div>

                {activeTab === "notices" && (
                  <div className="space-y-3">
                    {mockNotices.map(n => (
                      <div key={n.id} className={`p-4 rounded-lg ${n.unread ? "bg-red-50 border border-red-100" : "bg-gray-50"}`}>
                        <div className="flex items-start gap-2">
                          {n.unread && <span className="w-2 h-2 rounded-full bg-[#DC143C] mt-1.5 flex-shrink-0" />}
                          <div>
                            <p className="text-sm">{n.text}</p>
                            <p className="text-xs text-gray-400 mt-1">{n.time}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === "clues" && (
                  <div className="text-center py-12">
                    <Eye size={40} className="mx-auto mb-3 text-gray-300" />
                    <p className="text-gray-500 text-sm">暂无线索记录</p>
                  </div>
                )}

                {activeTab === "following" && (
                  <div className="text-center py-12">
                    <Heart size={40} className="mx-auto mb-3 text-gray-300" />
                    <p className="text-gray-500 text-sm">暂未关注任何人</p>
                  </div>
                )}

                {activeTab === "messages" && (
                  <div className="text-center py-12">
                    <MessageCircle size={40} className="mx-auto mb-3 text-gray-300" />
                    <p className="text-gray-500 text-sm">暂无消息</p>
                  </div>
                )}

                {activeTab === "settings" && (
                  <div className="space-y-3 sm:space-y-4">
                    <div className="flex items-center justify-between py-3 border-b border-gray-100">
                      <span className="text-sm">用户名</span>
                      <span className="text-sm text-gray-500">{user.username}</span>
                    </div>
                    <div className="flex items-center justify-between py-3 border-b border-gray-100">
                      <span className="text-sm">邮箱</span>
                      <span className="text-sm text-gray-500">{user.email}</span>
                    </div>
                    <div className="flex items-center justify-between py-3 border-b border-gray-100">
                      <span className="text-sm">身份角色</span>
                      <span className={`text-sm font-medium ${
                        user.role === "super_admin" ? "text-amber-600" : isAdmin() ? "text-red-600" : "text-gray-600"
                      }`}>{roleLabel}</span>
                    </div>
                    <div className="flex items-center justify-between py-3 border-b border-gray-100">
                      <span className="text-sm">注册时间</span>
                      <span className="text-sm text-gray-500">{user.createdAt ? new Date(user.createdAt).toLocaleDateString("zh-CN") : "-"}</span>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <span className="text-sm">隐藏身份信息</span>
                      <button
                        onClick={() => setHideInfo(!hideInfo)}
                        className={`w-12 h-6 rounded-full transition-colors ${
                          hideInfo ? "bg-[#DC143C]" : "bg-gray-300"
                        } relative`}
                      >
                        <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                          hideInfo ? "translate-x-6" : "translate-x-0.5"
                        }`} />
                      </button>
                    </div>
                    <div className="mt-6 pt-4 border-t border-gray-100">
                      <ChangePassword onSuccess={() => { logout(); navigate("/login"); }} />
                    </div>
                  </div>
                )}

                {activeTab === "help" && (
                  <div className="space-y-3">
                    {["如何发布寻人信息？", "如何修改已发布的信息？", "线索如何提交？", "如何联系管理员？"].map((q, i) => (
                      <button key={i} className="w-full text-left p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{q}</span>
                          <ChevronRight size={14} className="text-gray-400" />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

