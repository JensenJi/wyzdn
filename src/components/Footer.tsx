import { Link } from "react-router-dom";
import { Phone, Mail, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#eaf3fa] border-t border-gray-200 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* 左侧栏 - 品牌信息（更宽，突出口号） */}
          <div className="md:col-span-5 space-y-3">
            <h3 className="text-lg font-bold text-gray-800">我要找到你</h3>
            <p className="text-xs text-gray-400">www.wyzdn.com</p>
            <p className="text-sm text-gray-600 leading-relaxed">
              我们帮助重逢，连接牵挂，找回故人，重拾情谊，让思念落地。
            </p>
            <p className="text-base font-semibold text-[#DC143C] leading-relaxed">
              心有所念，终能相见。
            </p>
          </div>

          {/* 中间栏 - 导航链接（与顶部导航一致） */}
          <div className="md:col-span-3 md:col-start-6 space-y-3">
            <h3 className="text-lg font-bold text-gray-800">导航链接</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-sm text-gray-600 hover:text-[#DC143C] transition-colors">
                  首页
                </Link>
              </li>
              <li>
                <Link to="/" className="text-sm text-gray-600 hover:text-[#DC143C] transition-colors">
                  全国数据
                </Link>
              </li>
              <li>
                <Link to="/this-month" className="text-sm text-gray-600 hover:text-[#DC143C] transition-colors">
                  当前新增
                </Link>
              </li>
              <li>
                <Link to="/history" className="text-sm text-gray-600 hover:text-[#DC143C] transition-colors">
                  历史数据
                </Link>
              </li>
              <li>
                <Link to="/publish" className="text-sm text-gray-600 hover:text-[#DC143C] transition-colors">
                  信息发布
                </Link>
              </li>
              <li>
                <Link to="/my" className="text-sm text-gray-600 hover:text-[#DC143C] transition-colors">
                  我的信息
                </Link>
              </li>
            </ul>
          </div>

          {/* 右侧栏 - 联系我们 + 友情链接 */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-lg font-bold text-gray-800">联系我们</h3>
            <ul className="space-y-2">
              <li className="flex items-center gap-2 text-sm text-gray-600">
                <Phone size={14} className="text-gray-400" />
                <span>19206261356</span>
              </li>
              <li className="flex items-center gap-2 text-sm text-gray-600">
                <Mail size={14} className="text-gray-400" />
                <span>admin@wyzdn.com</span>
              </li>
              <li className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin size={14} className="text-gray-400" />
                <span>山东济宁</span>
              </li>
            </ul>
            <h3 className="text-lg font-bold text-gray-800 pt-2">友情链接</h3>
            <div className="flex flex-col gap-2">
              <a
                href="https://www.jensenji.cn"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-gray-600 hover:text-[#DC143C] transition-colors"
              >
                www.jensenji.cn
              </a>
              <a
                href="https://www.ssol.cn"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-gray-600 hover:text-[#DC143C] transition-colors"
              >
                www.ssol.cn
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 底部版权栏 */}
      <div className="border-t border-gray-200/50 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs text-gray-400">
            &copy; {new Date().getFullYear()} 我要找到你 版权所有
          </p>
        </div>
      </div>
    </footer>
  );
}
