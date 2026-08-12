import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard, ClipboardCheck, Users, BarChart3, Settings, LogOut, Search,
  CheckCircle, XCircle, Trash2, Eye, Filter, MessageCircle, Heart, Share2, Bookmark, Send,
} from "lucide-react";
import * as echarts from "echarts";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChangePassword from "@/components/ChangePassword";
import { api, getCurrentUser, isAdmin, isSuperAdmin, ROLE_LABELS, logout } from "@/api";
import type { MissingPerson, VisitStats } from "@/types";

const PROVINCES = [
  "北京","天津","上海","重庆","河北","山西","辽宁","吉林","黑龙江",
  "江苏","浙江","安徽","福建","江西","山东","河南","湖北","湖南",
  "广东","海南","四川","贵州","云南","陕西","甘肃","青海","台湾",
  "内蒙古","广西","西藏","宁夏","新疆",
];

type Tab = "dashboard" | "review" | "messages" | "users" | "my" | "account";

interface Comment {
  id: string;
  personId: string;
  personName: string;
  content: string;
  userName: string;
  createdAt: string;
  status: "pending" | "approved" | "rejected";
}

const statusMap: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: "待审核", color: "text-amber-600", bg: "bg-amber-100" },
  approved: { label: "已通过", color: "text-green-600", bg: "bg-green-100" },
  rejected: { label: "已拒绝", color: "text-red-600", bg: "bg-red-100" },
};

const deviceModelColors: Record<string, string> = {
  Windows: "#3B82F6",
  Mac: "#8B5CF6",
  iPhone: "#DC143C",
  Android: "#10B981",
  鸿蒙: "#F59E0B",
};

export default function Admin() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("dashboard");
  const [persons, setPersons] = useState<MissingPerson[]>([]);
  const [allPersons, setAllPersons] = useState<MissingPerson[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stats, setStats] = useState<VisitStats | null>(null);
  const [selectedPerson, setSelectedPerson] = useState<MissingPerson | null>(null);

  // Message review state
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentSearch, setCommentSearch] = useState("");
  const [commentFilter, setCommentFilter] = useState("all");

  // Admin user features: favorites, messages, forwards
  const [myTab, setMyTab] = useState<"favorites" | "myMessages" | "forwards">("favorites");
  const [favorites, setFavorites] = useState<MissingPerson[]>([]);
  const [myMessages, setMyMessages] = useState<Comment[]>([]);
  const [forwards, setForwards] = useState<MissingPerson[]>([]);
  const [userList, setUserList] = useState<any[]>([]);

  const loadUsers = useCallback(() => {
    api.getUsers().then(setUserList).catch(() => setUserList([]));
  }, []);

  const browserRef = useRef<HTMLDivElement>(null);
  const deviceRef = useRef<HTMLDivElement>(null);
  const provinceRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const trendRef = useRef<HTMLDivElement>(null);
  const browserEngineRef = useRef<HTMLDivElement>(null);
  const deviceModelRef = useRef<HTMLDivElement>(null);
  const locationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) { alert("请先登录"); navigate("/login"); return; }
    if (!isAdmin()) { alert("没有管理员权限"); navigate("/"); return; }

    loadUsers();

    api.getMissingPersons().then((all) => {
      setAllPersons(all);
      setPersons(all.filter((p) => p.status === "pending"));
      // Load admin favorites from localStorage
      const favIds = JSON.parse(localStorage.getItem("wyzdn_admin_favorites") || "[]");
      setFavorites(all.filter(p => favIds.includes(p.id)));
      const fwdIds = JSON.parse(localStorage.getItem("wyzdn_admin_forwards") || "[]");
      setForwards(all.filter(p => fwdIds.includes(p.id)));
    });
    api.getVisitStats().then(setStats).catch(() => {});
  }, [navigate]);

  // Demo comments for message review
  useEffect(() => {
    if (tab === "messages" && comments.length === 0) {
      const demo: Comment[] = [
        { id: "1", personId: "1", personName: "张三", content: "我在北京见过这个人，好像是去年冬天", userName: "热心网友A", createdAt: "2026-07-01 14:30", status: "pending" },
        { id: "2", personId: "2", personName: "李四", content: "这个信息有误，我认识这个人，请管理员核实", userName: "热心网友B", createdAt: "2026-07-02 09:15", status: "pending" },
        { id: "3", personId: "3", personName: "王五", content: "提供线索：在广州天河区见过类似人员", userName: "知情者C", createdAt: "2026-07-03 16:45", status: "pending" },
        { id: "4", personId: "1", personName: "张三", content: "已确认是本人，感谢平台", userName: "家属D", createdAt: "2026-07-04 11:20", status: "approved" },
        { id: "5", personId: "4", personName: "赵六", content: "虚假信息，请删除", userName: "举报者E", createdAt: "2026-07-05 08:00", status: "rejected" },
      ];
      setComments(demo);
    }
  }, [tab, comments.length]);

  useEffect(() => {
    if (tab !== "dashboard" || !stats) return;
    const browserChart = browserRef.current ? echarts.init(browserRef.current) : null;
    const deviceChart = deviceRef.current ? echarts.init(deviceRef.current) : null;
    const provinceChart = provinceRef.current ? echarts.init(provinceRef.current) : null;
    const statusChart = statusRef.current ? echarts.init(statusRef.current) : null;
    const trendChart = trendRef.current ? echarts.init(trendRef.current) : null;
    const browserEngineChart = browserEngineRef.current ? echarts.init(browserEngineRef.current) : null;
    const deviceModelChart = deviceModelRef.current ? echarts.init(deviceModelRef.current) : null;
    const locationChart = locationRef.current ? echarts.init(locationRef.current) : null;

    if (browserChart && stats.browsers) {
      const data = Object.entries(stats.browsers).map(([k, v]) => ({ name: k, value: v })).sort((a, b) => b.value - a.value);
      browserChart.setOption({
        tooltip: { trigger: "axis" },
        grid: { left: "3%", right: "4%", bottom: "3%", containLabel: true },
        xAxis: { type: "category", data: data.map(d => d.name) },
        yAxis: { type: "value" },
        series: [{ type: "bar", data: data.map(d => d.value), itemStyle: { color: "#3B82F6", borderRadius: [4,4,0,0] }, barWidth: "50%" }],
      });
    } else if (browserChart) {
      browserChart.setOption({
        tooltip: { trigger: "axis" },
        grid: { left: "3%", right: "4%", bottom: "3%", containLabel: true },
        xAxis: { type: "category", data: ["Chrome", "Edge", "Safari", "Firefox", "其他"] },
        yAxis: { type: "value" },
        series: [{ type: "bar", data: [45, 20, 18, 10, 7], itemStyle: { color: "#3B82F6", borderRadius: [4,4,0,0] }, barWidth: "50%" }],
      });
    }

    if (deviceChart && stats.devices) {
      const data = Object.entries(stats.devices).map(([k, v]) => ({ name: k, value: v }));
      deviceChart.setOption({
        tooltip: { trigger: "item" },
        legend: { bottom: 0 },
        series: [{
          type: "pie", radius: ["40%", "70%"],
          data: data.map((d, i) => ({ ...d, itemStyle: { color: ["#3B82F6","#DC143C","#10B981","#F59E0B","#8B5CF6"][i] } })),
        }],
      });
    } else if (deviceChart) {
      deviceChart.setOption({
        tooltip: { trigger: "item" },
        legend: { bottom: 0 },
        series: [{
          type: "pie", radius: ["40%", "70%"],
          data: [
            { name: "Desktop", value: 55, itemStyle: { color: "#3B82F6" } },
            { name: "Mobile", value: 40, itemStyle: { color: "#10B981" } },
            { name: "Tablet", value: 5, itemStyle: { color: "#F59E0B" } },
          ],
        }],
      });
    }

    if (provinceChart && stats.provinces) {
      const data = Object.entries(stats.provinces).map(([k, v]) => ({ name: k, value: v })).sort((a, b) => b.value - a.value).slice(0, 10);
      provinceChart.setOption({
        tooltip: { trigger: "axis" },
        grid: { left: "3%", right: "4%", bottom: "3%", containLabel: true },
        xAxis: { type: "value" },
        yAxis: { type: "category", data: data.map(d => d.name).reverse() },
        series: [{ type: "bar", data: data.map(d => d.value).reverse(), itemStyle: { color: "#DC143C", borderRadius: [0,4,4,0] }, barWidth: "60%" }],
      });
    }

    if (statusChart) {
      const p = allPersons.filter(x => x.status === "pending").length;
      const a = allPersons.filter(x => x.status === "approved").length;
      const r = allPersons.filter(x => x.status === "rejected").length;
      statusChart.setOption({
        tooltip: { trigger: "item" },
        series: [{
          type: "pie", radius: "60%",
          data: [
            { value: p || 12, name: "待审核", itemStyle: { color: "#F59E0B" } },
            { value: a || 45, name: "已通过", itemStyle: { color: "#10B981" } },
            { value: r || 3, name: "已拒绝", itemStyle: { color: "#EF4444" } },
          ],
        }],
      });
    }

    if (trendChart && allPersons.length) {
      const byDate: Record<string, { total: number; approved: number }> = {};
      allPersons.forEach(p => {
        const d = p.createdAt?.slice(0, 10);
        if (!d) return;
        if (!byDate[d]) byDate[d] = { total: 0, approved: 0 };
        byDate[d].total++;
        if (p.status === "approved") byDate[d].approved++;
      });
      const dates = Object.keys(byDate).sort().slice(-7);
      trendChart.setOption({
        tooltip: { trigger: "axis" },
        grid: { left: "3%", right: "4%", bottom: "3%", containLabel: true },
        xAxis: { type: "category", data: dates },
        yAxis: { type: "value" },
        series: [
          { name: "总提交", type: "line", data: dates.map(d => byDate[d].total), smooth: true, itemStyle: { color: "#3B82F6" } },
          { name: "已通过", type: "line", data: dates.map(d => byDate[d].approved), smooth: true, itemStyle: { color: "#10B981" } },
        ],
      });
    } else if (trendChart) {
      trendChart.setOption({
        tooltip: { trigger: "axis" },
        grid: { left: "3%", right: "4%", bottom: "3%", containLabel: true },
        xAxis: { type: "category", data: ["07-01","07-02","07-03","07-04","07-05","07-06","07-07"] },
        yAxis: { type: "value" },
        series: [
          { name: "总提交", type: "line", data: [5,8,12,7,15,10,9], smooth: true, itemStyle: { color: "#3B82F6" } },
          { name: "已通过", type: "line", data: [3,6,8,5,10,7,6], smooth: true, itemStyle: { color: "#10B981" } },
        ],
      });
    }

    // Browser engine chart (fix: was reusing browserRef)
    if (browserEngineChart) {
      browserEngineChart.setOption({
        tooltip: { trigger: "item" },
        legend: { bottom: 0 },
        series: [{
          type: "pie", radius: ["30%", "60%"],
          data: [
            { name: "Chromium", value: 70, itemStyle: { color: "#3B82F6" } },
            { name: "WebKit", value: 20, itemStyle: { color: "#10B981" } },
            { name: "Gecko", value: 8, itemStyle: { color: "#F59E0B" } },
            { name: "其他", value: 2, itemStyle: { color: "#8B5CF6" } },
          ],
        }],
      });
    }

    // Device model pie chart (Win/Mac/iPhone/Android/鸿蒙)
    if (deviceModelChart) {
      const deviceModelData = stats.deviceModels && Object.keys(stats.deviceModels).length > 0
        ? Object.entries(stats.deviceModels).map(([k, v]) => ({ name: k, value: v }))
        : [
            { name: "Windows", value: 40 },
            { name: "Mac", value: 10 },
            { name: "iPhone", value: 25 },
            { name: "Android", value: 18 },
            { name: "鸿蒙", value: 7 },
          ];
      deviceModelChart.setOption({
        tooltip: { trigger: "item", formatter: "{b}: {c} ({d}%)" },
        legend: { bottom: 0, type: "scroll" },
        series: [{
          type: "pie", radius: ["35%", "65%"],
          data: deviceModelData.map(d => ({
            ...d,
            itemStyle: { color: deviceModelColors[d.name] || "#6B7280" },
          })),
          label: { formatter: "{b}\n{d}%" },
        }],
      });
    }

    // Source location bar chart (country/region)
    if (locationChart) {
      const locationData = stats.locations && Object.keys(stats.locations).length > 0
      ? Object.entries(stats.locations).map(([k, v]) => ({ name: k, value: v })).sort((a, b) => b.value - a.value).slice(0, 10)
        : [
            { name: "中国大陆", value: 85 },
            { name: "中国香港", value: 4 },
            { name: "中国台湾", value: 3 },
            { name: "美国", value: 2.5 },
            { name: "日本", value: 1.5 },
            { name: "新加坡", value: 1 },
            { name: "加拿大", value: 1 },
            { name: "澳大利亚", value: 0.8 },
            { name: "英国", value: 0.7 },
            { name: "韩国", value: 0.5 },
          ];
      locationChart.setOption({
        tooltip: { trigger: "axis", formatter: "{b}: {c}%" },
        grid: { left: "3%", right: "6%", bottom: "3%", containLabel: true },
        xAxis: { type: "value", name: "占比(%)" },
        yAxis: { type: "category", data: locationData.map(d => d.name).reverse() },
        series: [{
          type: "bar",
          data: locationData.map(d => ({ value: d.value, itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: "#3B82F6" }, { offset: 1, color: "#8B5CF6" }]) } })).reverse(),
          barWidth: "55%",
          label: { show: true, position: "right", formatter: "{c}%" },
        }],
      });
    }

    const allCharts = [browserChart, deviceChart, provinceChart, statusChart, trendChart, browserEngineChart, deviceModelChart, locationChart];
    const resize = () => allCharts.forEach(c => c?.resize());
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [tab, stats, allPersons]);

  const handleApprove = useCallback(async (p: MissingPerson) => {
    try {
      await api.updatePersonStatus(p.id, "approved");
      setPersons(prev => prev.filter(x => x.id !== p.id));
      setAllPersons(prev => prev.map(x => x.id === p.id ? { ...x, status: "approved" } : x));
    } catch { alert("操作失败"); }
  }, []);

  const handleReject = useCallback(async (p: MissingPerson) => {
    try {
      await api.updatePersonStatus(p.id, "rejected");
      setPersons(prev => prev.filter(x => x.id !== p.id));
      setAllPersons(prev => prev.map(x => x.id === p.id ? { ...x, status: "rejected" } : x));
    } catch { alert("操作失败"); }
  }, []);

  const handleFavorite = useCallback((p: MissingPerson) => {
    setFavorites(prev => {
      const exists = prev.find(x => x.id === p.id);
      const next = exists ? prev.filter(x => x.id !== p.id) : [...prev, p];
      localStorage.setItem("wyzdn_admin_favorites", JSON.stringify(next.map(x => x.id)));
      return next;
    });
  }, []);

  const handleForward = useCallback((p: MissingPerson) => {
    setForwards(prev => {
      const exists = prev.find(x => x.id === p.id);
      const next = exists ? prev.filter(x => x.id !== p.id) : [...prev, p];
      localStorage.setItem("wyzdn_admin_forwards", JSON.stringify(next.map(x => x.id)));
      return next;
    });
  }, []);

  const handleSendMessage = useCallback((personId: string, content: string) => {
    const person = allPersons.find(p => p.id === personId);
    if (!person || !content.trim()) return;
    const newMsg: Comment = {
      id: Date.now().toString(),
      personId,
      personName: person.name,
      content: content.trim(),
      userName: "管理员",
      createdAt: new Date().toLocaleString("zh-CN"),
      status: "approved",
    };
    setMyMessages(prev => [newMsg, ...prev]);
    setComments(prev => [newMsg, ...prev]);
  }, [allPersons]);

  const handleDelete = useCallback(async (p: MissingPerson) => {
    if (!confirm(`确认要删除 ${p.name} 的信息？`)) return;
    try {
      await api.deletePerson(p.id);
      setAllPersons(prev => prev.filter(x => x.id !== p.id));
      setPersons(prev => prev.filter(x => x.id !== p.id));
    } catch { alert("删除失败"); }
  }, []);

  // Comment review handlers
  const handleCommentAction = useCallback((id: string, action: "pending" | "approved" | "rejected") => {
    setComments(prev => prev.map(c => c.id === id ? { ...c, status: action } : c));
  }, []);

  const filtered = allPersons.filter(p => {
    if (search && !p.name.includes(search) && !p.systemId?.includes(search) && !p.phone?.includes(search)) return false;
    if (statusFilter !== "all" && p.status !== statusFilter) return false;
    return true;
  });

  const filteredComments = comments.filter(c => {
    if (commentSearch && !c.content.includes(commentSearch) && !c.personName.includes(commentSearch) && !c.userName.includes(commentSearch)) return false;
    if (commentFilter !== "all" && c.status !== commentFilter) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <div className="flex pt-14 sm:pt-16">
        {/* Sidebar */}
        <aside className="fixed left-0 top-14 sm:top-16 h-full w-64 bg-[var(--secondary-color)] text-white flex flex-col z-40 hidden md:flex">
          <div className="p-6 border-b border-blue-700">
            <h1 className="text-xl font-bold">我要找到你</h1>
            <p className="text-blue-300 text-sm">管理后台</p>
          </div>
          <nav className="flex-1 p-4 space-y-2">
            {[
              { key: "dashboard", icon: LayoutDashboard, label: "数据看板" },
              { key: "review", icon: ClipboardCheck, label: "信息审核", count: persons.length },
              { key: "messages", icon: MessageCircle, label: "留言审核", count: comments.filter(c => c.status === "pending").length },
              { key: "users", icon: Users, label: "用户管理" },
              { key: "my", icon: Bookmark, label: "我的工作台" },
              { key: "account", icon: Settings, label: "账号设置" },
            ].map(item => (
              <button
                key={item.key}
                onClick={() => setTab(item.key as Tab)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  tab === item.key ? "bg-blue-600 text-white" : "text-blue-200 hover:bg-blue-800"
                }`}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
                {(item as any).count > 0 && (
                  <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{(item as any).count}</span>
                )}
              </button>
            ))}
          </nav>
          <div className="p-4 border-t border-blue-700">
            <button className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-blue-200 hover:bg-blue-800 transition-colors"
              onClick={() => { logout(); navigate("/login"); }}>
              <LogOut size={20} /> <span>退出登录</span>
            </button>
          </div>
        </aside>

        {/* Mobile tabs */}
        <div className="md:hidden fixed top-14 left-0 right-0 z-30 bg-white border-b border-gray-200 flex overflow-x-auto">
          {[
            { key: "dashboard", label: "数据看板" },
            { key: "review", label: "审核", count: persons.length },
            { key: "messages", label: "留言", count: comments.filter(c => c.status === "pending").length },
            { key: "users", label: "用户" },
            { key: "my", label: "工作台" },
            { key: "account", label: "设置" },
          ].map(item => (
            <button
              key={item.key}
              onClick={() => setTab(item.key as Tab)}
              className={`flex-1 py-3 text-sm font-medium text-center whitespace-nowrap ${
                tab === item.key ? "text-[var(--primary-color)] border-b-2 border-[var(--primary-color)]" : "text-gray-500"
              }`}
            >
              {item.label} {(item as any).count > 0 && `(${(item as any).count})`}
            </button>
          ))}
          <button
            onClick={() => { logout(); navigate("/"); }}
            className="flex-shrink-0 py-3 px-3 text-sm font-medium text-red-500 whitespace-nowrap flex items-center gap-1"
          >
            <LogOut size={14} />
            退出
          </button>
        </div>

        {/* Main */}
        <main className="flex-1 ml-0 md:ml-64 p-4 sm:p-8 pt-4 md:pt-8 mt-12 md:mt-0 min-w-0">
          {tab === "dashboard" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-800">数据看板</h2>
              {/* Stat cards - responsive grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
                {[
                  { label: "总发布量", value: allPersons.length, icon: BarChart3, color: "blue" },
                  { label: "今日新增", value: allPersons.filter(p => new Date(p.createdAt).toDateString() === new Date().toDateString()).length, icon: BarChart3, color: "green" },
                  { label: "总寻人", value: allPersons.length, icon: ClipboardCheck, color: "purple" },
                  { label: "待审核", value: persons.length, icon: ClipboardCheck, color: "amber" },
                  { label: "已通过", value: allPersons.filter(p => p.status === "approved").length, icon: CheckCircle, color: "green" },
                  { label: "已拒绝", value: allPersons.filter(p => p.status === "rejected").length, icon: XCircle, color: "red" },
                ].map((item, i) => (
                  <div key={i} className="bg-white rounded-xl p-3 sm:p-6 shadow-sm">
                    <p className="text-gray-500 text-xs sm:text-sm truncate">{item.label}</p>
                    <p className={`text-lg sm:text-3xl font-bold mt-1 sm:mt-2 text-${item.color}-600`}>{item.value}</p>
                  </div>
                ))}
              </div>
              {/* Charts grid - fully responsive */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="bg-white rounded-xl p-3 sm:p-6 shadow-sm">
                  <h3 className="font-bold mb-2 sm:mb-4 text-sm sm:text-base">近7日趋势</h3>
                  <div ref={trendRef} style={{ height: 250 }} className="w-full min-w-[500px]" />
                </div>
                <div className="bg-white rounded-xl p-3 sm:p-6 shadow-sm">
                  <h3 className="font-bold mb-2 sm:mb-4 text-sm sm:text-base">浏览器分布</h3>
                  <div ref={browserRef} style={{ height: 250 }} className="w-full min-w-[500px]" />
                </div>
                <div className="bg-white rounded-xl p-3 sm:p-6 shadow-sm">
                  <h3 className="font-bold mb-2 sm:mb-4 text-sm sm:text-base">设备类型分布</h3>
                  <div ref={deviceRef} style={{ height: 250 }} className="w-full min-w-[500px]" />
                </div>
                <div className="bg-white rounded-xl p-3 sm:p-6 shadow-sm">
                  <h3 className="font-bold mb-2 sm:mb-4 text-sm sm:text-base">省份分布 TOP10</h3>
                  <div ref={provinceRef} style={{ height: 250 }} className="w-full min-w-[500px]" />
                </div>
                <div className="bg-white rounded-xl p-3 sm:p-6 shadow-sm">
                  <h3 className="font-bold mb-2 sm:mb-4 text-sm sm:text-base">状态分布</h3>
                  <div ref={statusRef} style={{ height: 250 }} className="w-full min-w-[500px]" />
                </div>
                <div className="bg-white rounded-xl p-3 sm:p-6 shadow-sm">
                  <h3 className="font-bold mb-2 sm:mb-4 text-sm sm:text-base">浏览器引擎分布</h3>
                  <div ref={browserEngineRef} style={{ height: 250 }} className="w-full min-w-[500px]" />
                </div>
                <div className="bg-white rounded-xl p-3 sm:p-6 shadow-sm">
                  <h3 className="font-bold mb-2 sm:mb-4 text-sm sm:text-base">设备浏览统计</h3>
                  <p className="text-xs text-gray-400 mb-1">Windows / Mac / iPhone / Android / 鸿蒙</p>
                  <div ref={deviceModelRef} style={{ height: 280 }} className="w-full min-w-[500px]" />
                </div>
                <div className="bg-white rounded-xl p-3 sm:p-6 shadow-sm">
                  <h3 className="font-bold mb-2 sm:mb-4 text-sm sm:text-base">来源地址统计</h3>
                  <p className="text-xs text-gray-400 mb-1">国家 / 地区访问占比</p>
                  <div ref={locationRef} style={{ height: 280 }} className="w-full min-w-[500px]" />
                </div>
              </div>
            </div>
          )}

          {tab === "review" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-gray-800">信息审核</h2>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <div className="relative w-full sm:w-auto">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="text" placeholder="搜索姓名、编号、电话" value={search}
                      onChange={e => setSearch(e.target.value)}
                      className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg w-full sm:w-64 focus:outline-none focus:border-blue-500" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Filter size={18} className="text-gray-400 flex-shrink-0" />
                    <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                      className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500">
                      <option value="all">全部状态</option>
                      <option value="pending">待审核</option>
                      <option value="approved">已通过</option>
                      <option value="rejected">已拒绝</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
                <table className="w-full text-sm min-w-[600px]">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50">
                      <th className="text-left py-3 px-4 font-medium text-gray-500">头像</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">姓名</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">编号</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">年龄/性别</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">省份</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">状态</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(p => (
                      <tr key={p.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4 px-4">
                          <img src={p.image || `https://picsum.photos/seed/${p.id}/200/200`} alt={p.name}
                            className="w-10 h-10 rounded-full object-cover" />
                        </td>
                        <td className="py-4 px-4 font-medium">{p.name}</td>
                        <td className="py-4 px-4 font-mono text-xs">{p.systemId}</td>
                        <td className="py-4 px-4">{p.age}岁 / {p.gender === "male" ? "男" : "女"}</td>
                        <td className="py-4 px-4">{p.province}</td>
                        <td className="py-4 px-4">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${statusMap[p.status].color} ${statusMap[p.status].bg}`}>
                            {statusMap[p.status].label}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-1">
                            <button onClick={() => setSelectedPerson(p)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg" title="查看详情"><Eye size={14} /></button>
                            <button onClick={() => handleFavorite(p)} className={`p-1.5 rounded-lg ${favorites.find(f => f.id === p.id) ? "text-red-500 bg-red-50" : "text-gray-400 hover:bg-red-50 hover:text-red-500"}`} title="收藏"><Heart size={14} fill={favorites.find(f => f.id === p.id) ? "currentColor" : "none"} /></button>
                            <button onClick={() => handleForward(p)} className={`p-1.5 rounded-lg ${forwards.find(f => f.id === p.id) ? "text-blue-500 bg-blue-50" : "text-gray-400 hover:bg-blue-50 hover:text-blue-500"}`} title="转发"><Share2 size={14} /></button>
                            <button onClick={() => {
                              const msg = prompt(`给 ${p.name} 留言:`);
                              if (msg) handleSendMessage(p.id, msg);
                            }} className="p-1.5 text-gray-400 hover:bg-green-50 hover:text-green-500 rounded-lg" title="留言"><Send size={14} /></button>
                            {p.status === "pending" && (
                              <>
                                <button onClick={() => handleApprove(p)} className="p-1.5 text-green-500 hover:bg-green-50 rounded-lg" title="通过审核"><CheckCircle size={14} /></button>
                                <button onClick={() => handleReject(p)} className="p-1.5 text-amber-500 hover:bg-amber-50 rounded-lg" title="拒绝审核"><XCircle size={14} /></button>
                              </>
                            )}
                            <button onClick={() => handleDelete(p)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg" title="删除"><Trash2 size={14} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filtered.length === 0 && (
                  <div className="text-center py-12 text-gray-500">暂无数据</div>
                )}
              </div>
            </div>
          )}

          {/* Message/comment review tab */}
          {tab === "messages" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-gray-800">留言审核</h2>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <div className="relative w-full sm:w-auto">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="text" placeholder="搜索留言内容、关联人员" value={commentSearch}
                      onChange={e => setCommentSearch(e.target.value)}
                      className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg w-full sm:w-64 focus:outline-none focus:border-blue-500" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Filter size={18} className="text-gray-400 flex-shrink-0" />
                    <select value={commentFilter} onChange={e => setCommentFilter(e.target.value)}
                      className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500">
                      <option value="all">全部状态</option>
                      <option value="pending">待审核</option>
                      <option value="approved">已通过</option>
                      <option value="rejected">已拒绝</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {filteredComments.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-xl shadow-sm">
                    <MessageCircle size={48} className="mx-auto mb-4 text-gray-300" />
                    <p className="text-gray-500">暂无留言</p>
                  </div>
                ) : (
                  filteredComments.map(comment => (
                    <div key={comment.id} className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-gray-800">{comment.userName}</span>
                          <span className="text-gray-400 text-xs">留言给</span>
                          <span className="font-medium text-[var(--primary-color)]">{comment.personName}</span>
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusMap[comment.status].color} ${statusMap[comment.status].bg}`}>
                            {statusMap[comment.status].label}
                          </span>
                        </div>
                        <span className="text-gray-400 text-xs whitespace-nowrap">{comment.createdAt}</span>
                      </div>
                      <p className="text-gray-600 text-sm mb-4">{comment.content}</p>
                      {comment.status === "pending" && (
                        <div className="flex gap-2">
                          <button onClick={() => handleCommentAction(comment.id, "approved")}
                            className="px-3 py-1.5 bg-green-500 text-white text-xs rounded-lg hover:bg-green-600 flex items-center gap-1">
                            <CheckCircle size={14} /> 通过
                          </button>
                          <button onClick={() => handleCommentAction(comment.id, "rejected")}
                            className="px-3 py-1.5 border border-amber-500 text-amber-600 text-xs rounded-lg hover:bg-amber-50 flex items-center gap-1">
                            <XCircle size={14} /> 拒绝
                          </button>
                        </div>
                      )}
                      {comment.status !== "pending" && (
                        <div className="flex gap-2">
                          <button onClick={() => handleCommentAction(comment.id, "pending")}
                            className="px-3 py-1.5 border border-gray-300 text-gray-600 text-xs rounded-lg hover:bg-gray-50">
                            恢复待审核
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === "users" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-800">用户管理</h2>
              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[500px]">
                    <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-3 text-left">用户</th>
                        <th className="px-4 py-3 text-left">邮箱</th>
                        <th className="px-4 py-3 text-left">角色</th>
                        <th className="px-4 py-3 text-left">区域</th>
                        <th className="px-4 py-3 text-left">状态</th>
                        <th className="px-4 py-3 text-left">注册时间</th>
                        <th className="px-4 py-3 text-left">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {userList.map((u: any) => (
                        <tr key={u.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                                u.role === "super_admin" ? "bg-amber-500" : u.role === "admin" ? "bg-red-500" : u.role === "local_admin" ? "bg-blue-500" : "bg-gray-400"
                              }`}>
                                {(u.username || "U")[0].toUpperCase()}
                              </div>
                              <span className="font-medium text-sm">{u.username || "-"}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">{u.email}</td>
                          <td className="px-4 py-3">
                            <select
                              value={u.role}
                              disabled={u.role === "super_admin" && !isSuperAdmin()}
                              onChange={(e) => api.updateUserRole(u.id, e.target.value).then(() => loadUsers())}
                              className={`text-xs px-2 py-1 rounded-full font-medium ${
                                u.role === "super_admin" ? "bg-amber-100 text-amber-700" :
                                u.role === "admin" ? "bg-red-100 text-red-700" :
                                u.role === "local_admin" ? "bg-blue-100 text-blue-700" :
                                "bg-gray-100 text-gray-600"
                              } border-0`}
                            >
                              <option value="user">普通用户</option>
                              <option value="local_admin">局域管理员</option>
                              <option value="admin">管理员</option>
                              {isSuperAdmin() && <option value="super_admin">主管理员</option>}
                            </select>
                            {u.role === "local_admin" && (
                              <select
                                value={u.region || ""}
                                onChange={(e) => api.updateUserRegion(u.id, e.target.value).then(() => loadUsers())}
                                className="text-xs px-2 py-1 rounded-full font-medium bg-blue-50 text-blue-600 border-0 ml-2"
                              >
                                <option value="">未分配区域</option>
                                {PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
                              </select>
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">{u.region || "-"}</td>
                          <td className="px-4 py-3">
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              u.status === "banned" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
                            }`}>
                              {u.status === "banned" ? "已封号" : "正常"}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-400">
                            {u.createdAt ? new Date(u.createdAt).toLocaleDateString("zh-CN") : "-"}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1">
                              {u.role !== "super_admin" && (
                                <>
                                  <button
                                    onClick={() => api.updateUserRole(u.id, u.status === "banned" ? "user" : "banned").then(() => loadUsers())}
                                    className={`p-1.5 rounded-lg text-xs ${
                                      u.status === "banned" ? "text-green-500 hover:bg-green-50" : "text-red-500 hover:bg-red-50"
                                    }`}
                                    title={u.status === "banned" ? "解封" : "封号"}
                                  >
                                    {u.status === "banned" ? "解封" : "封号"}
                                  </button>
                                  <button
                                    onClick={() => { if (confirm(`确定删除用户 ${u.username}？`)) api.deleteUser(u.id).then(() => loadUsers()); }}
                                    className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                                    title="删除"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </>
                              )}
                              {u.role === "super_admin" && (
                                <span className="text-xs text-amber-500">主管理员</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                      {userList.length === 0 && (
                        <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400 text-sm">暂无注册用户</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === "my" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-800">我的工作台</h2>
              {/* Sub tabs */}
              <div className="flex gap-2 border-b border-gray-200">
                {[
                  { key: "favorites" as const, label: "我的收藏", icon: Heart },
                  { key: "myMessages" as const, label: "我的留言", icon: MessageCircle },
                  { key: "forwards" as const, label: "我的转发", icon: Share2 },
                ].map(t => (
                  <button
                    key={t.key}
                    onClick={() => setMyTab(t.key)}
                    className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                      myTab === t.key ? "border-[#DC143C] text-[#DC143C]" : "border-transparent text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    <t.icon size={16} />
                    {t.label}
                  </button>
                ))}
              </div>

              {myTab === "favorites" && (
                <div className="space-y-3">
                  {favorites.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm p-12 text-center text-gray-500">
                      <Heart size={48} className="mx-auto mb-4 text-gray-300" />
                      <p>暂无收藏的寻人信息</p>
                      <p className="text-sm text-gray-400 mt-1">在信息审核页点击爱心图标收藏</p>
                    </div>
                  ) : (
                    favorites.map(p => (
                      <div key={p.id} className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-4">
                        <img src={p.image || `https://picsum.photos/seed/${p.id}/200/200`} alt={p.name} className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold">{p.name}</span>
                            <span className="text-xs text-gray-400">{p.age}岁 / {p.gender === "male" ? "男" : "女"}</span>
                          </div>
                          <p className="text-sm text-gray-500 truncate">{p.missingLocation}</p>
                          <p className="text-xs text-gray-400">{p.province} · 编号 {p.systemId}</p>
                        </div>
                        <button onClick={() => handleFavorite(p)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                          <Heart size={18} fill="currentColor" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {myTab === "myMessages" && (
                <div className="space-y-3">
                  {myMessages.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm p-12 text-center text-gray-500">
                      <MessageCircle size={48} className="mx-auto mb-4 text-gray-300" />
                      <p>暂无留言记录</p>
                      <p className="text-sm text-gray-400 mt-1">在信息审核页选择人员发送留言</p>
                    </div>
                  ) : (
                    myMessages.map(m => (
                      <div key={m.id} className="bg-white rounded-xl p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium text-[#DC143C]">我</span>
                          <span className="text-gray-400 text-xs">留言给</span>
                          <span className="font-medium">{m.personName}</span>
                          <span className="text-gray-400 text-xs ml-auto">{m.createdAt}</span>
                        </div>
                        <p className="text-gray-600 text-sm">{m.content}</p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {myTab === "forwards" && (
                <div className="space-y-3">
                  {forwards.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm p-12 text-center text-gray-500">
                      <Share2 size={48} className="mx-auto mb-4 text-gray-300" />
                      <p>暂无转发的寻人信息</p>
                      <p className="text-sm text-gray-400 mt-1">在信息审核页点击转发图标</p>
                    </div>
                  ) : (
                    forwards.map(p => (
                      <div key={p.id} className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-4">
                        <img src={p.image || `https://picsum.photos/seed/${p.id}/200/200`} alt={p.name} className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold">{p.name}</span>
                            <span className="text-xs text-gray-400">{p.age}岁 / {p.gender === "male" ? "男" : "女"}</span>
                          </div>
                          <p className="text-sm text-gray-500 truncate">{p.missingLocation}</p>
                          <p className="text-xs text-gray-400">{p.province} · 编号 {p.systemId}</p>
                        </div>
                        <button onClick={() => handleForward(p)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg">
                          <Share2 size={18} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {tab === "account" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-800">账号设置</h2>
              <ChangePassword onSuccess={() => { logout(); navigate("/login"); }} />
            </div>
          )}
        </main>
      </div>

      {/* Modal */}
      {selectedPerson && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedPerson(null)}>
          <div className="bg-white rounded-xl p-4 sm:p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-gray-800">失散人员详情</h3>
              <button onClick={() => setSelectedPerson(null)} className="p-2 hover:bg-gray-100 rounded-lg"><XCircle size={20} className="text-gray-500" /></button>
            </div>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="w-full md:w-32 flex-shrink-0">
                <img src={selectedPerson.image || `https://picsum.photos/seed/${selectedPerson.id}/200/200`} alt={selectedPerson.name}
                  className="w-full aspect-[3/4] object-cover rounded-lg" />
              </div>
              <div className="flex-1 space-y-3">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><p className="text-gray-400">系统编号</p><p className="font-mono font-bold">{selectedPerson.systemId}</p></div>
                  <div><p className="text-gray-400">身份证号</p><p className="font-mono">{selectedPerson.idCard}</p></div>
                  <div><p className="text-gray-400">姓名</p><p className="font-bold text-[var(--primary-color)]">{selectedPerson.name}</p></div>
                  <div><p className="text-gray-400">性别/年龄</p><p>{selectedPerson.gender === "male" ? "男" : "女"} / {selectedPerson.age}岁</p></div>
                  <div><p className="text-gray-400">失联日期</p><p>{selectedPerson.missingDate}</p></div>
                  <div><p className="text-gray-400">联系方式</p><p>{selectedPerson.phone}</p></div>
                </div>
                <div><p className="text-sm text-gray-400">失联地点</p><p className="text-sm">{selectedPerson.missingLocation}</p></div>
                {selectedPerson.description && <div><p className="text-sm text-gray-400">描述</p><p className="text-sm whitespace-pre-wrap">{selectedPerson.description}</p></div>}
                <div className="flex flex-wrap gap-4 pt-4 border-t border-gray-100 text-sm">
                  <div><p className="text-gray-400">省份</p><p>{selectedPerson.province}</p></div>
                  <div><p className="text-gray-400">城市</p><p>{selectedPerson.city || "-"}</p></div>
                  <div><p className="text-gray-400">状态</p><span className={`px-2 py-1 rounded text-xs font-medium ${statusMap[selectedPerson.status].color} ${statusMap[selectedPerson.status].bg}`}>{statusMap[selectedPerson.status].label}</span></div>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
              {selectedPerson.status === "pending" && (
                <>
                  <button onClick={() => { handleReject(selectedPerson); setSelectedPerson(null); }}
                    className="px-4 py-2 border border-amber-500 text-amber-600 rounded-lg hover:bg-amber-50">拒绝审核</button>
                  <button onClick={() => { handleApprove(selectedPerson); setSelectedPerson(null); }}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600">通过审核</button>
                </>
              )}
              <button onClick={() => { handleDelete(selectedPerson); setSelectedPerson(null); }}
                className="px-4 py-2 border border-red-500 text-red-600 rounded-lg hover:bg-red-50">删除信息</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
