import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { LogIn, Eye, EyeOff, AlertTriangle } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { api } from "@/api";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.email.trim()) errs.email = "请输入邮箱";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "邮箱格式不正确";
    if (!form.password) errs.password = "请输入密码";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const data = await api.login(form.email, form.password);
      localStorage.setItem("wyzdn_current_user", JSON.stringify(data.user));
      navigate("/");
    } catch (err: any) {
      alert(err.message || "登录失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-color)]">
      <Header />
      <main className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-[var(--primary-color)] rounded-full flex items-center justify-center mx-auto mb-4">
            <LogIn size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800">用户登录</h1>
          <p className="text-gray-500 mt-2">登录后可发布寻人信息</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                邮箱 <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  if (errors.email) setErrors({ ...errors, email: "" });
                }}
                className={`input-field ${errors.email ? "border-red-500" : ""}`}
                placeholder="请输入邮箱"
              />
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                密码 <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPwd ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => {
                    setForm({ ...form, password: e.target.value });
                    if (errors.password) setErrors({ ...errors, password: "" });
                  }}
                  className={`input-field w-full ${errors.password ? "border-red-500" : ""}`}
                  placeholder="请输入密码"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPwd ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
            </div>

            <div className="flex items-start gap-2 p-4 bg-yellow-50 rounded-lg">
              <AlertTriangle size={20} className="text-yellow-600 flex-shrink-0 mt-0.5" />
              <p className="text-yellow-700 text-sm">目前仅支持邮箱登录，暂不支持手机号登录</p>
            </div>

            <button type="submit" className="w-full btn-primary py-3" disabled={loading}>
              {loading ? "登录中..." : "登录"}
            </button>

            <div className="flex justify-between text-sm">
              <Link to="/forgot-password" className="text-[var(--primary-color)] hover:underline">
                忘记密码？
              </Link>
              <Link to="/register" className="text-[var(--primary-color)] hover:underline">
                没有账号？注册
              </Link>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
