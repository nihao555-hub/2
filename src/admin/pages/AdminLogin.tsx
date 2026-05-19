import { FormEvent, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { getSupabase, isSupabaseConfigured } from "../../lib/supabase";

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/admin/leads";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => {
      if (data.session) navigate(from, { replace: true });
    });
  }, [from, navigate]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const sb = getSupabase();
    if (!sb) {
      setError("Supabase 未配置");
      return;
    }
    setLoading(true);
    const { error: authError } = await sb.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    navigate(from, { replace: true });
  };

  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
        <div className="max-w-md rounded-xl bg-white border border-slate-200 p-6 text-center shadow-sm">
          <p className="font-semibold text-slate-900 mb-2">未配置 Supabase</p>
          <p className="text-sm text-slate-600 mb-4">请设置 VITE_SUPABASE_URL 与 VITE_SUPABASE_ANON_KEY 后重启 dev server。</p>
          <Link to="/" className="text-sm text-blue-600 hover:underline">
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm rounded-xl bg-white border border-slate-200 p-6 shadow-sm space-y-4"
      >
        <h1 className="text-xl font-semibold text-slate-900">后台登录</h1>
        <p className="text-sm text-slate-500">使用 Supabase 控制台创建的管理员邮箱登录。</p>
        <label className="block text-sm">
          <span className="text-slate-600">邮箱</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </label>
        <label className="block text-sm">
          <span className="text-slate-600">密码</span>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </label>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-slate-900 text-white py-2 text-sm font-medium disabled:opacity-60"
        >
          {loading ? "登录中…" : "登录"}
        </button>
        <Link to="/" className="block text-center text-sm text-slate-500 hover:text-slate-800">
          返回网站
        </Link>
      </form>
    </div>
  );
}
