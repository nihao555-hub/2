import type { ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { CasePainItem, CaseResultItem, CaseSolutionStep } from "../../app/components/case-study/CaseStudyShowcaseBlock";

function painToRow(item: CasePainItem): { label: string; text: string } {
  if (typeof item === "string") return { label: item, text: "" };
  return { label: item.label, text: item.text ?? "" };
}

function rowToPain(row: { label: string; text: string }): CasePainItem {
  if (row.text.trim()) return { label: row.label.trim(), text: row.text.trim() };
  return row.label.trim();
}

type Props = {
  painItems: CasePainItem[];
  onPainChange: (items: CasePainItem[]) => void;
  results: CaseResultItem[];
  onResultsChange: (items: CaseResultItem[]) => void;
  steps: CaseSolutionStep[];
  onStepsChange: (items: CaseSolutionStep[]) => void;
};

const th = "px-3 py-2 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide";
const td = "px-3 py-2 align-top";
const input =
  "w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300";

export default function CaseStudyContentTables({
  painItems,
  onPainChange,
  results,
  onResultsChange,
  steps,
  onStepsChange,
}: Props) {
  const painRows = painItems.map(painToRow);

  const updatePain = (index: number, patch: Partial<{ label: string; text: string }>) => {
    const next = painRows.map((r, i) => (i === index ? { ...r, ...patch } : r));
    onPainChange(next.map(rowToPain).filter((p) => (typeof p === "string" ? p.length > 0 : p.label.length > 0)));
  };

  const addPain = () => onPainChange([...painItems, { label: "", text: "" }]);
  const removePain = (index: number) => onPainChange(painItems.filter((_, i) => i !== index));

  const updateResult = (index: number, patch: Partial<CaseResultItem>) => {
    onResultsChange(results.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  };
  const addResult = () => onResultsChange([...results, { label: "", highlight: "" }]);
  const removeResult = (index: number) => onResultsChange(results.filter((_, i) => i !== index));

  const updateStep = (index: number, patch: Partial<CaseSolutionStep>) => {
    onStepsChange(steps.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  };
  const addStep = () =>
    onStepsChange([
      ...steps,
      { num: String(steps.length + 1).padStart(2, "0"), title: "", description: "" },
    ]);
  const removeStep = (index: number) => onStepsChange(steps.filter((_, i) => i !== index));

  return (
    <div className="space-y-8">
      <ListTable
        title="痛点列表"
        onAdd={addPain}
        empty="暂无行，点击「添加一行」"
        headers={["标题", "说明（可选）", ""]}
        colSpan={3}
        rows={painRows}
        renderRow={(row, i) => (
          <tr key={i}>
            <td className={td}>
              <input
                value={row.label}
                onChange={(e) => updatePain(i, { label: e.target.value })}
                className={input}
                placeholder="例如：获客难"
              />
            </td>
            <td className={td}>
              <input
                value={row.text}
                onChange={(e) => updatePain(i, { text: e.target.value })}
                className={input}
                placeholder="补充说明"
              />
            </td>
            <td className={td}>
              <DeleteBtn onClick={() => removePain(i)} />
            </td>
          </tr>
        )}
      />

      <ListTable
        title="成果指标"
        onAdd={addResult}
        empty="暂无行"
        headers={["指标名", "高亮数值（可选）", ""]}
        colSpan={3}
        rows={results}
        renderRow={(row, i) => (
          <tr key={i}>
            <td className={td}>
              <input
                value={row.label}
                onChange={(e) => updateResult(i, { label: e.target.value })}
                className={input}
                placeholder="例如：营收增长"
              />
            </td>
            <td className={td}>
              <input
                value={row.highlight ?? ""}
                onChange={(e) => updateResult(i, { highlight: e.target.value })}
                className={input}
                placeholder="例如：+42%"
              />
            </td>
            <td className={td}>
              <DeleteBtn onClick={() => removeResult(i)} />
            </td>
          </tr>
        )}
      />

      <ListTable
        title="交付步骤"
        onAdd={addStep}
        addLabel="添加一步"
        empty="暂无步骤"
        headers={["序号", "步骤标题", "说明", ""]}
        colSpan={4}
        minWidth="640px"
        rows={steps}
        renderRow={(row, i) => (
          <tr key={i}>
            <td className={td}>
              <input
                value={row.num}
                onChange={(e) => updateStep(i, { num: e.target.value })}
                className={input}
                placeholder="01"
              />
            </td>
            <td className={td}>
              <input
                value={row.title}
                onChange={(e) => updateStep(i, { title: e.target.value })}
                className={input}
              />
            </td>
            <td className={td}>
              <textarea
                value={row.description}
                onChange={(e) => updateStep(i, { description: e.target.value })}
                rows={2}
                className={`${input} resize-y min-h-[2.5rem]`}
              />
            </td>
            <td className={td}>
              <DeleteBtn onClick={() => removeStep(i)} />
            </td>
          </tr>
        )}
      />
    </div>
  );
}

function DeleteBtn({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="p-1.5 text-red-600 hover:bg-red-50 rounded" aria-label="删除">
      <Trash2 className="w-4 h-4" />
    </button>
  );
}

function ListTable<T>({
  title,
  onAdd,
  addLabel = "添加一行",
  empty,
  headers,
  colSpan,
  minWidth = "480px",
  rows,
  renderRow,
}: {
  title: string;
  onAdd: () => void;
  addLabel?: string;
  empty: string;
  headers: string[];
  colSpan: number;
  minWidth?: string;
  rows: T[];
  renderRow: (row: T, index: number) => ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-2">
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg px-2.5 py-1.5 hover:bg-slate-50"
        >
          <Plus className="w-3.5 h-3.5" /> {addLabel}
        </button>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-sm" style={{ minWidth }}>
          <thead className="bg-slate-50">
            <tr>
              {headers.map((h) => (
                <th key={h || "act"} className={h ? th : `${th} w-14`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={colSpan} className="px-3 py-6 text-center text-slate-400 text-xs">
                  {empty}
                </td>
              </tr>
            ) : (
              rows.map((row, i) => renderRow(row, i))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
