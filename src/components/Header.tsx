import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Menu, X, Search, Shield, LogIn, LogOut } from "lucide-react";
import { isAdmin, getCurrentUser, logout } from "@/api";

const navLinks = [
  { path: "/", label: "全国数据" },
  { path: "/this-month", label: "当前新增" },
  { path: "/history", label: "历史数据" },
  { path: "/publish", label: "信息发布" },
  { path: "/login", label: "登录注册" },
];

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [adminVisible, setAdminVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    setAdminVisible(isAdmin());
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    setAdminVisible(false);
    navigate("/");
    window.location.reload();
  };

  const isActive = (path: string) => location.pathname === path;

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-[#eaf3fa] shadow-sm" : "bg-[#eaf3fa]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16">
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#DC143C"/>
  <circle cx="12" cy="9" r="3" fill="white"/>
</svg>
            <div className="leading-tight">
              <div className="text-base sm:text-lg font-bold text-gray-800 -mb-0.5">我要找到你</div>
              <div className="text-[10px] sm:text-xs text-gray-400">https://www.wyzdn.com</div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center space-x-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive(link.path)
                    ? "text-[var(--primary-color)]"
                    : "text-gray-600 hover:text-gray-800"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {adminVisible && (
              <Link
                to="/admin"
                className={`text-sm font-medium transition-colors whitespace-nowrap flex items-center gap-1 ${
                  isActive("/admin")
                    ? "text-[var(--primary-color)]"
                    : "text-gray-600 hover:text-gray-800"
                }`}
              >
                <Shield size={14} />
                管理后台
              </Link>
            )}
            {getCurrentUser() ? (
              <button
                onClick={handleLogout}
                className="text-sm font-medium text-gray-600 hover:text-red-600 transition-colors whitespace-nowrap flex items-center gap-1"
              >
                <LogOut size={14} />
                退出
              </button>
            ) : (
              <Link
                to="/login"
                className={`text-sm font-medium transition-colors whitespace-nowrap flex items-center gap-1 ${
                  isActive("/login") ? "text-[var(--primary-color)]" : "text-gray-600 hover:text-gray-800"
                }`}
              >
                <LogIn size={14} />
                登录注册
              </Link>
            )}
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearch}
                placeholder="输入编号/姓名/电话全国查询"
                className="w-72 pl-8 pr-3 py-1.5 text-sm border border-gray-300 rounded-full bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] focus:border-transparent placeholder-gray-400"
              />
            </div>
          </nav>

          <button
            className="md:hidden p-2 text-gray-600 hover:text-gray-800"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-[#eaf3fa] border-t border-gray-100 shadow-lg">
          <div className="px-4 py-3 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? "text-[var(--primary-color)] bg-red-50"
                    : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {adminVisible && (
              <Link
                to="/admin"
                className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                  isActive("/admin")
                    ? "text-[var(--primary-color)] bg-red-50"
                    : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                }`}
              >
                <Shield size={16} />
                管理后台
              </Link>
            )}
            {getCurrentUser() ? (
              <button
                onClick={handleLogout}
                className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
              >
                <LogOut size={16} />
                退出登录
              </button>
            ) : (
              <Link
                to="/login"
                className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive("/login") ? "text-[var(--primary-color)] bg-red-50" : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                }`}
              >
                登录注册
              </Link>
            )}
            <div className="relative px-1 pt-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearch}
                placeholder="输入编号/姓名/电话全国查询"
                className="w-full pl-10 pr-3 py-2 text-sm border border-gray-300 rounded-full bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] focus:border-transparent placeholder-gray-400"
              />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
