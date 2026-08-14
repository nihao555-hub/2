import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { getSupabase } from "../lib/supabase";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded-lg text-sm font-medium ${isActive ? "bg-slate-800 text-white" : "text-slate-600 hover:bg-slate-100"}`;

export default function AdminLayout() {
  const navigate = useNavigate();

  const signOut = async () => {
    const sb = getSupabase();
    await sb?.auth.signOut();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link to="/admin/leads" className="font-semibold text-slate-900">
              O-Link 后台
            </Link>
            <nav className="flex gap-1">
              <NavLink to="/admin/leads" className={navClass}>
                线索
              </NavLink>
              <NavLink to="/admin/enterprises" className={navClass}>
                企业库
              </NavLink>
              <NavLink to="/admin/cases" className={navClass}>
                案例库
              </NavLink>
              <NavLink to="/admin/pages" className={navClass}>
                页面
              </NavLink>
              <NavLink to="/admin/settings" className={navClass}>
                联系方式
              </NavLink>
              <NavLink to="/admin/line" className={navClass}>
                LINE
              </NavLink>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <a href="/" className="text-sm text-slate-500 hover:text-slate-800">
              返回网站
            </a>
            <button
              type="button"
              onClick={() => void signOut()}
              className="text-sm px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
            >
              退出
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
