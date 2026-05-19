import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { getSupabase, isSupabaseConfigured } from "../lib/supabase";

export default function AdminAuthGuard() {
  const location = useLocation();
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) {
      setAuthed(false);
      setReady(true);
      return;
    }

    sb.auth.getSession().then(({ data }) => {
      setAuthed(Boolean(data.session));
      setReady(true);
    });

    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => {
      setAuthed(Boolean(session));
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-600">
        …
      </div>
    );
  }

  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
        <div className="max-w-md rounded-xl bg-white border border-slate-200 p-6 text-center shadow-sm">
          <p className="font-semibold text-slate-900 mb-2">未配置 Supabase</p>
          <p className="text-sm text-slate-600">
            请在 .env.local 设置 VITE_SUPABASE_URL 与 VITE_SUPABASE_ANON_KEY，并执行 supabase/schema.sql。详见 docs/SUPABASE_SETUP.md
          </p>
        </div>
      </div>
    );
  }

  if (!authed) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  return <Outlet />;
}
