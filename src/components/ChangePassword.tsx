import { useState } from "react";
import { KeyRound, Eye, EyeOff, CheckCircle, AlertTriangle } from "lucide-react";
import { api } from "@/api";

interface ChangePasswordProps {
  onSuccess?: () => void;
}

export default function ChangePassword({ onSuccess }: ChangePasswordProps) {
  const [form, setForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.oldPassword) errs.oldPassword = "请输入原密码";
    if (!form.newPassword) errs.newPassword = "请输入新密码";
    else if (form.newPassword.length < 6) errs.newPassword = "密码至少6位";
    if (form.newPassword !== form.confirmPassword)
      errs.confirmPassword = "两次密码不一致";
    if (form.oldPassword === form.newPassword && form.oldPassword)
      errs.newPassword = "新密码不能与原密码相同";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await api.changePassword(form.oldPassword, form.newPassword);
      setSuccess(true);
      setForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
      setTimeout(() => {
        setSuccess(false);
        onSuccess?.();
      }, 2000);
    } catch (err: any) {
      setErrors({ ...errors, oldPassword: err.message || "修改失败" });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle size={32} className="text-green-500" />
        </div>
        <h3 className="text-lg font-bold text-gray-800 mb-1">密码修改成功</h3>
        <p className="text-sm text-gray-500">请使用新密码重新登录</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 max-w-md">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-[#DC143C] rounded-full flex items-center justify-center">
          <KeyRound size={24} className="text-white" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-800">修改密码</h3>
          <p className="text-sm text-gray-500">为了账号安全，请定期修改密码</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Old Password */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            原密码 <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showOld ? "text" : "password"}
              value={form.oldPassword}
              onChange={(e) => {
                setForm({ ...form, oldPassword: e.target.value });
                if (errors.oldPassword) setErrors({ ...errors, oldPassword: "" });
              }}
              className={`input-field w-full ${errors.oldPassword ? "border-red-500" : ""}`}
              placeholder="请输入原密码"
            />
            <button
              type="button"
              onClick={() => setShowOld(!showOld)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showOld ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {errors.oldPassword && (
            <p className="text-red-500 text-sm mt-1">{errors.oldPassword}</p>
          )}
        </div>

        {/* New Password */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            新密码 <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showNew ? "text" : "password"}
              value={form.newPassword}
              onChange={(e) => {
                setForm({ ...form, newPassword: e.target.value });
                if (errors.newPassword) setErrors({ ...errors, newPassword: "" });
              }}
              className={`input-field w-full ${errors.newPassword ? "border-red-500" : ""}`}
              placeholder="请输入新密码（至少6位）"
            />
            <button
              type="button"
              onClick={() => setShowNew(!showNew)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showNew ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {errors.newPassword && (
            <p className="text-red-500 text-sm mt-1">{errors.newPassword}</p>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            确认新密码 <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showConfirm ? "text" : "password"}
              value={form.confirmPassword}
              onChange={(e) => {
                setForm({ ...form, confirmPassword: e.target.value });
                if (errors.confirmPassword)
                  setErrors({ ...errors, confirmPassword: "" });
              }}
              className={`input-field w-full ${errors.confirmPassword ? "border-red-500" : ""}`}
              placeholder="请再次输入新密码"
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>
          )}
        </div>

        <div className="flex items-start gap-2 p-3 bg-yellow-50 rounded-lg">
          <AlertTriangle size={18} className="text-yellow-600 flex-shrink-0 mt-0.5" />
          <p className="text-yellow-700 text-sm">
            修改密码后需要重新登录。请确保记住新密码。
          </p>
        </div>

        <button
          type="submit"
          className="w-full btn-primary py-3"
          disabled={loading}
        >
          {loading ? "修改中..." : "确认修改"}
        </button>
      </form>
    </div>
  );
}
