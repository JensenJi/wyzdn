import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle, AlertTriangle, Upload, X, Heart, LogIn, UserPlus } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { api, isLoggedIn, getCurrentUser } from "@/api";

const PROVINCES = [
  "北京","天津","上海","重庆","河北","山西","辽宁","吉林","黑龙江",
  "江苏","浙江","安徽","福建","江西","山东","河南","湖北","湖南",
  "广东","海南","四川","贵州","云南","陕西","甘肃","青海","台湾",
  "内蒙古","广西","西藏","宁夏","新疆",
];
const REASONS = ["毕业","离职","退伍","同事"];

function calcAgeFromIdCard(idCard: string): number | null {
  if (!idCard || idCard.length !== 18) return null;
  const yearStr = idCard.substring(6, 10);
  const year = parseInt(yearStr, 10);
  if (isNaN(year)) return null;
  const currentYear = new Date().getFullYear();
  return currentYear - year;
}

export default function Publish() {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    setLoggedIn(isLoggedIn());
  }, []);

  const [form, setForm] = useState({
    systemId: Date.now().toString(),
    idCard: "",
    name: "",
    age: "",
    gender: "male",
    province: "",
    city: "",
    missingDate: "",
    missingReason: "",
    contactInfo: "",
    wechat: "",
    homeAddress: "",
    missingLocation: "",
    height: "",
    weight: "",
    characteristics: "",
    clothing: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "idCard" && value.length === 18) {
        const age = calcAgeFromIdCard(value);
        if (age !== null) next.age = String(age);
      }
      return next;
    });
    if (errors[name]) setErrors({ ...errors, [name]: "" });
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { alert("图片大小不能超过2MB"); return; }
      const reader = new FileReader();
      reader.onload = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "请输入姓名";
    if (!form.age) errs.age = "请输入年龄";
    if (!form.province) errs.province = "请选择省份";
    if (!form.missingDate) errs.missingDate = "请选择失联日期";
    if (!form.missingReason) errs.missingReason = "请选择失联原因";
    if (!form.contactInfo.trim()) errs.contactInfo = "请输入联系电话";
    if (!form.homeAddress.trim()) errs.homeAddress = "请输入家庭地址";
    if (!form.missingLocation.trim()) errs.missingLocation = "请输入失联地点";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const description = [
        form.height && `身高：${form.height}`,
        form.weight && `体重：${form.weight}`,
        form.characteristics && `特征：${form.characteristics}`,
        form.clothing && `衣着：${form.clothing}`,
      ].filter(Boolean).join("\n");

      await api.submitPerson({
        systemId: form.systemId,
        idCard: form.idCard || "未知",
        name: form.name,
        age: parseInt(form.age),
        gender: form.gender as "male" | "female",
        province: form.province,
        city: form.city,
        missingDate: form.missingDate,
        missingReason: form.missingReason,
        phone: form.contactInfo,
        wechat: form.wechat,
        homeAddress: form.homeAddress,
        missingLocation: form.missingLocation,
        description,
        image: preview || undefined,
      });
      setSubmitted(true);
      setTimeout(() => navigate("/"), 2000);
    } catch {
      alert("提交失败，请重试");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[var(--bg-color)]">
        <Header />
        <main className="flex items-center justify-center px-4 pt-24">
          <div className="card text-center py-16 max-w-md">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={48} className="text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">提交成功</h2>
            <p className="text-gray-500">信息已提交，我们会尽快审核</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Not logged in - show login/register prompt
  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-[var(--bg-color)]">
        <Header />
        <main className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-[#DC143C] rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart size={36} className="text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800">发布信息</h1>
            <p className="text-gray-500 mt-2">心有所念 终能相见</p>
          </div>

          <div className="card p-8 text-center">
            <div className="flex items-start gap-2 p-4 bg-yellow-50 rounded-lg mb-6">
              <AlertTriangle size={20} className="text-yellow-600 flex-shrink-0 mt-0.5" />
              <p className="text-yellow-700 text-sm text-left">
                发布寻人信息前需要先注册并登录。这样可以更好地管理信息质量，防止虚假信息。
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => navigate("/login")}
                className="flex-1 bg-[#DC143C] text-white py-3 rounded-lg text-sm font-medium hover:bg-[#b01030] transition-colors flex items-center justify-center gap-2"
              >
                <LogIn size={16} />
                登录
              </button>
              <button
                onClick={() => navigate("/register")}
                className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
              >
                <UserPlus size={16} />
                注册
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const currentUser = getCurrentUser();

  return (
    <div className="min-h-screen bg-[var(--bg-color)]">
      <Header />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">发布信息</h1>
          <p className="text-gray-500 mt-2 flex items-center justify-center gap-1">
            <Heart size={16} className="text-[#DC143C]" />
            心有所念 终能相见
          </p>
          {currentUser && (
            <p className="text-sm text-gray-400 mt-1">
              当前用户：{currentUser.username}
            </p>
          )}
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">系统编号</label>
                <input type="text" name="systemId" value={form.systemId} readOnly className="input-field bg-gray-100" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  身份证号
                </label>
                <input type="text" name="idCard" value={form.idCard} onChange={handleChange}
                  className={`input-field ${errors.idCard ? "border-red-500" : ""}`} placeholder="请输入身份证号或留空" />
                {errors.idCard && <p className="text-red-500 text-sm mt-1">{errors.idCard}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  姓名 <span className="text-red-500">*</span>
                </label>
                <input type="text" name="name" value={form.name} onChange={handleChange}
                  className={`input-field ${errors.name ? "border-red-500" : ""}`} placeholder="请输入姓名" />
                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  性别 <span className="text-red-500">*</span>
                </label>
                <div className="flex space-x-4">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="radio" name="gender" value="male" checked={form.gender === "male"} onChange={handleChange} />
                    <span>男</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="radio" name="gender" value="female" checked={form.gender === "female"} onChange={handleChange} />
                    <span>女</span>
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  年龄 <span className="text-red-500">*</span>
                </label>
                <input type="number" name="age" value={form.age} onChange={handleChange}
                  className={`input-field ${errors.age ? "border-red-500" : ""}`} placeholder="自动计算或手动输入" />
                {errors.age && <p className="text-red-500 text-sm mt-1">{errors.age}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  省份 <span className="text-red-500">*</span>
                </label>
                <select name="province" value={form.province} onChange={handleChange}
                  className={`input-field ${errors.province ? "border-red-500" : ""}`}>
                  <option value="">请选择省份</option>
                  {PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
                {errors.province && <p className="text-red-500 text-sm mt-1">{errors.province}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">城市</label>
                <input type="text" name="city" value={form.city} onChange={handleChange}
                  className="input-field" placeholder="请输入城市" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  失联日期 <span className="text-red-500">*</span>
                </label>
                <input type="date" name="missingDate" value={form.missingDate} onChange={handleChange}
                  className={`input-field ${errors.missingDate ? "border-red-500" : ""}`} />
                {errors.missingDate && <p className="text-red-500 text-sm mt-1">{errors.missingDate}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  失联原因 <span className="text-red-500">*</span>
                </label>
                <select name="missingReason" value={form.missingReason} onChange={handleChange}
                  className={`input-field ${errors.missingReason ? "border-red-500" : ""}`}>
                  <option value="">请选择失联原因</option>
                  {REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
                {errors.missingReason && <p className="text-red-500 text-sm mt-1">{errors.missingReason}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  微信/电话 <span className="text-red-500">*</span>
                </label>
                <input type="text" name="contactInfo" value={form.contactInfo} onChange={handleChange}
                  className={`input-field ${errors.contactInfo ? "border-red-500" : ""}`} placeholder="请输入联系电话" />
                {errors.contactInfo && <p className="text-red-500 text-sm mt-1">{errors.contactInfo}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">微信</label>
                <input type="text" name="wechat" value={form.wechat} onChange={handleChange}
                  className="input-field" placeholder="请输入微信号" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  家庭地址 <span className="text-red-500">*</span>
                </label>
                <input type="text" name="homeAddress" value={form.homeAddress} onChange={handleChange}
                  className={`input-field ${errors.homeAddress ? "border-red-500" : ""}`} placeholder="请输入家庭地址" />
                {errors.homeAddress && <p className="text-red-500 text-sm mt-1">{errors.homeAddress}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  失联地点 <span className="text-red-500">*</span>
                </label>
                <input type="text" name="missingLocation" value={form.missingLocation} onChange={handleChange}
                  className={`input-field ${errors.missingLocation ? "border-red-500" : ""}`} placeholder="请输入详细失联地点" />
                {errors.missingLocation && <p className="text-red-500 text-sm mt-1">{errors.missingLocation}</p>}
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg p-4">
              <h4 className="text-sm font-bold text-gray-700 mb-4">
                身体特征
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">身高</label>
                  <input type="text" name="height" value={form.height} onChange={handleChange}
                    className="input-field" placeholder="如：105cm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">体重</label>
                  <input type="text" name="weight" value={form.weight} onChange={handleChange}
                    className="input-field" placeholder="如：18kg" />
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">外貌特征</label>
                <textarea name="characteristics" value={form.characteristics} onChange={handleChange}
                  className="input-field h-20 resize-none" placeholder="描述外貌特征，如：圆脸、白皮肤、大眼睛、小嘴巴等" />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">失联时衣着</label>
                <textarea name="clothing" value={form.clothing} onChange={handleChange}
                  className="input-field h-20 resize-none" placeholder="描述失联时衣着，如：红色上衣、蓝色牛仔裤、白色运动鞋" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">照片</label>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
              {preview ? (
                <div className="relative inline-block">
                  <img src={preview} alt="预览" className="max-w-[200px] max-h-[200px] rounded-lg border-2 border-gray-200" />
                  <button type="button" onClick={() => setPreview(null)}
                    className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors">
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div onClick={() => fileRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-[var(--primary-color)] transition-colors cursor-pointer">
                  <Upload size={40} className="mx-auto text-gray-400 mb-2" />
                  <p className="text-gray-500">点击上传照片</p>
                  <p className="text-gray-400 text-sm mt-1">支持 JPG、PNG 格式，不超过2MB</p>
                </div>
              )}
            </div>

            <div className="flex items-start gap-2 p-4 bg-yellow-50 rounded-lg">
              <AlertTriangle size={20} className="text-yellow-600 flex-shrink-0 mt-0.5" />
              <p className="text-yellow-700 text-sm">请确保提供的信息真实有效，虚假信息可能会承担法律责任。提交后我们会审核。</p>
            </div>

            <div className="flex gap-4">
              <button type="button" onClick={() => navigate("/")}
                className="flex-1 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium">
                取消
              </button>
              <button type="submit" className="flex-1 btn-primary" disabled={submitting}>
                {submitting ? "提交中..." : "提交信息"}
              </button>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
