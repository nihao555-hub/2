import { useEffect, useState } from "react";
import { Link } from "react-router";
import { listPageContentRows } from "../../lib/pageContent";

const PAGES = [
  { slug: "home", label: "首页" },
  { slug: "services", label: "业务板块" },
] as const;

const LOCALES = [
  { id: "zh", label: "中文" },
  { id: "en", label: "English" },
  { id: "th", label: "ไทย" },
] as const;

export default function AdminPagesList() {
  const [rows, setRows] = useState<Awaited<ReturnType<typeof listPageContentRows>>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void listPageContentRows()
      .then(setRows)
      .finally(() => setLoading(false));
  }, []);

  const countFor = (slug: string, locale: string) =>
    rows.find((r) => r.slug === slug && r.locale === locale)?.blockCount ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">页面编辑（Puck）</h1>
        <p className="mt-2 text-sm text-slate-600">
          拖拽区块、修改文字与图片。保存后前台对应语言页面即时生效；区块为空时仍显示原版静态页面。
        </p>
      </div>

      {loading ? (
        <p className="text-slate-500 text-sm">加载中…</p>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="px-4 py-3">页面</th>
                <th className="px-4 py-3">语言</th>
                <th className="px-4 py-3">区块数</th>
                <th className="px-4 py-3">操作</th>
              </tr>
            </thead>
            <tbody>
              {PAGES.flatMap((page) =>
                LOCALES.map((loc) => (
                  <tr key={`${page.slug}-${loc.id}`} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-medium">{page.label}</td>
                    <td className="px-4 py-3">{loc.label}</td>
                    <td className="px-4 py-3 text-slate-500">{countFor(page.slug, loc.id)}</td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/admin/pages/${page.slug}/edit?locale=${loc.id}`}
                        className="text-blue-600 hover:underline font-medium"
                      >
                        编辑
                      </Link>
                    </td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-slate-500">
        首次编辑可点「载入默认区块」再发布。预览：保存后打开前台对应语言页面查看。
      </p>
    </div>
  );
}
