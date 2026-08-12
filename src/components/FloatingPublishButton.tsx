import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { PenSquare, X, LogIn, UserPlus } from "lucide-react";
import { isLoggedIn } from "@/api";

export default function FloatingPublishButton() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showMenu, setShowMenu] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    setLoggedIn(isLoggedIn());
  }, [location.pathname]);

  // Don't show on publish, login, register pages
  const hiddenPaths = ["/publish", "/login", "/register", "/forgot-password"];
  if (hiddenPaths.includes(location.pathname)) return null;

  const handlePublish = () => {
    if (loggedIn) {
      navigate("/publish");
    } else {
      setShowMenu(true);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={handlePublish}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-[#DC143C] text-white rounded-full shadow-lg hover:bg-[#b01030] transition-all hover:scale-110 flex items-center justify-center group"
        title="发布寻人信息"
      >
        <PenSquare size={24} className="group-hover:rotate-12 transition-transform" />
        {/* Pulse ring */}
        <span className="absolute inset-0 rounded-full bg-[#DC143C] animate-ping opacity-20" />
      </button>

      {/* Login/Register Prompt Modal */}
      {showMenu && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4"
          onClick={() => setShowMenu(false)}
        >
          <div
            className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-800">发布信息前请先登录</h3>
              <button
                onClick={() => setShowMenu(false)}
                className="p-1 hover:bg-gray-100 rounded-lg text-gray-400"
              >
                <X size={20} />
              </button>
            </div>
            <p className="text-sm text-gray-500 mb-5">
              您需要注册并登录后才能发布寻人信息，这样我们可以更好地管理信息质量。
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowMenu(false);
                  navigate("/login");
                }}
                className="flex-1 bg-[#DC143C] text-white py-2.5 rounded-lg text-sm font-medium hover:bg-[#b01030] transition-colors flex items-center justify-center gap-2"
              >
                <LogIn size={16} />
                登录
              </button>
              <button
                onClick={() => {
                  setShowMenu(false);
                  navigate("/register");
                }}
                className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
              >
                <UserPlus size={16} />
                注册
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
