import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, KeyRound, CheckCircle, AlertTriangle } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) { setError("请输入邮箱"); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("邮箱格式不正确"); return; }
    setError("");
    setLoading(true);
    try {
      setSent(true);
    } catch {
      setError("发送邮件失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-color)]">
      <Header />
      <main className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="text-center mb-8">
          <button
            onClick={() => navigate("/login")}
            className="flex items-center text-gray-500 hover:text-gray-700 mb-4 mx-auto"
          >
            <ArrowLeft size={20} className="mr-2" /> 返回登录
          </button>
          <div className="w-16 h-16 bg-[var(--primary-color)] rounded-full flex items-center justify-center mx-auto mb-4">
            <KeyRound size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800">忘记密码</h1>
          <p className="text-gray-500 mt-2">输入注册邮箱，我们将发送重置链接</p>
        </div>

        {sent ? (
          <div className="card text-center py-16">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={48} className="text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">邮件已发送</h2>
            <p className="text-gray-500">请查看您的邮箱，按照指引重置密码</p>
            <button onClick={() => navigate("/login")} className="btn-primary inline-block mt-6 px-8">
              返回登录
            </button>
          </div>
        ) : (
          <div className="card">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  邮箱 <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); if (error) setError(""); }}
                  className={`input-field ${error ? "border-red-500" : ""}`}
                  placeholder="请输入注册邮箱"
                />
                {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
              </div>

              <div className="flex items-start gap-2 p-4 bg-yellow-50 rounded-lg">
                <AlertTriangle size={20} className="text-yellow-600 flex-shrink-0 mt-0.5" />
                <p className="text-yellow-700 text-sm">如果该邮箱已注册，您将收到重置密码的邮件</p>
              </div>

              <button type="submit" className="w-full btn-primary py-3" disabled={loading}>
                {loading ? "发送中..." : "发送重置链接"}
              </button>
            </form>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
