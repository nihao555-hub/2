import { useEffect, useState } from "react";
import { getSupabase } from "../../lib/supabase";

type ContactLead = {
  id: string;
  created_at: string;
  full_name: string;
  phone: string;
  business_segment: string | null;
  industry: string | null;
  business_areas: string | null;
  difficulties: string | null;
  locale: string | null;
};

type ChatLead = {
  id: string;
  created_at: string;
  name: string;
  phone: string;
  locale: string | null;
};

type EnterpriseEntry = {
  id: string;
  created_at: string;
  company_name: string;
  contact_name: string;
  phone: string;
  business_intro: string;
  address: string;
  resource_needs: string;
  locale: string | null;
};

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleString("zh-CN", { hour12: false });
  } catch {
    return iso;
  }
}

export default function AdminLeads() {
  const [contactLeads, setContactLeads] = useState<ContactLead[]>([]);
  const [chatLeads, setChatLeads] = useState<ChatLead[]>([]);
  const [enterpriseEntries, setEnterpriseEntries] = useState<EnterpriseEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) {
      setError("Supabase 未配置");
      setLoading(false);
      return;
    }

    Promise.all([
      sb.from("contact_leads").select("*").order("created_at", { ascending: false }).limit(200),
      sb.from("chat_leads").select("*").order("created_at", { ascending: false }).limit(200),
      sb.from("enterprise_entries").select("*").order("created_at", { ascending: false }).limit(200),
    ])
      .then(([contactRes, chatRes, enterpriseRes]) => {
        if (contactRes.error) throw contactRes.error;
        if (chatRes.error) throw chatRes.error;
        if (enterpriseRes.error) throw enterpriseRes.error;
        setContactLeads((contactRes.data ?? []) as ContactLead[]);
        setChatLeads((chatRes.data ?? []) as ChatLead[]);
        setEnterpriseEntries((enterpriseRes.data ?? []) as EnterpriseEntry[]);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-slate-500">加载中…</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-lg font-semibold mb-3">加入会员申请 ({contactLeads.length})</h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-sm min-w-[800px]">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="px-3 py-2">时间</th>
                <th className="px-3 py-2">企业名称</th>
                <th className="px-3 py-2">联系人</th>
                <th className="px-3 py-2">电话</th>
                <th className="px-3 py-2">行业</th>
                <th className="px-3 py-2">业务板块</th>
                <th className="px-3 py-2">难题</th>
                <th className="px-3 py-2">语言</th>
              </tr>
            </thead>
            <tbody>
              {contactLeads.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-3 py-6 text-center text-slate-400">
                    暂无数据
                  </td>
                </tr>
              ) : (
                contactLeads.map((row) => (
                  <tr key={row.id} className="border-t border-slate-100">
                    <td className="px-3 py-2 whitespace-nowrap">{formatTime(row.created_at)}</td>
                    <td className="px-3 py-2 font-medium">{row.business_areas ?? "—"}</td>
                    <td className="px-3 py-2">{row.full_name}</td>
                    <td className="px-3 py-2 tabular-nums">{row.phone}</td>
                    <td className="px-3 py-2">{row.industry ?? "—"}</td>
                    <td className="px-3 py-2">{row.business_segment ?? "—"}</td>
                    <td className="px-3 py-2 text-slate-600 max-w-xs line-clamp-2">{row.difficulties ?? "—"}</td>
                    <td className="px-3 py-2">{row.locale ?? "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-3">客服留言 ({chatLeads.length})</h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="px-3 py-2">时间</th>
                <th className="px-3 py-2">称呼</th>
                <th className="px-3 py-2">电话</th>
                <th className="px-3 py-2">语言</th>
              </tr>
            </thead>
            <tbody>
              {chatLeads.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-3 py-6 text-center text-slate-400">
                    暂无数据
                  </td>
                </tr>
              ) : (
                chatLeads.map((row) => (
                  <tr key={row.id} className="border-t border-slate-100">
                    <td className="px-3 py-2 whitespace-nowrap">{formatTime(row.created_at)}</td>
                    <td className="px-3 py-2">{row.name}</td>
                    <td className="px-3 py-2">{row.phone}</td>
                    <td className="px-3 py-2">{row.locale ?? "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-3">企业入库 ({enterpriseEntries.length})</h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="px-3 py-2">时间</th>
                <th className="px-3 py-2">企业名称</th>
                <th className="px-3 py-2">联系人</th>
                <th className="px-3 py-2">电话</th>
                <th className="px-3 py-2">业务</th>
                <th className="px-3 py-2">地址</th>
                <th className="px-3 py-2">需求资源</th>
              </tr>
            </thead>
            <tbody>
              {enterpriseEntries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 py-6 text-center text-slate-400">
                    暂无数据（请确认已执行 schema 中的 enterprise_entries 表）
                  </td>
                </tr>
              ) : (
                enterpriseEntries.map((row) => (
                  <tr key={row.id} className="border-t border-slate-100 align-top">
                    <td className="px-3 py-2 whitespace-nowrap">{formatTime(row.created_at)}</td>
                    <td className="px-3 py-2 font-medium">{row.company_name}</td>
                    <td className="px-3 py-2">{row.contact_name}</td>
                    <td className="px-3 py-2">{row.phone}</td>
                    <td className="px-3 py-2 max-w-[200px]">{row.business_intro}</td>
                    <td className="px-3 py-2 max-w-[160px]">{row.address}</td>
                    <td className="px-3 py-2 max-w-[200px]">{row.resource_needs}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
