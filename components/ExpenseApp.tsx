"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { Category, Expense } from "@/data";
import { categories } from "@/data";

type View = "dashboard" | "list" | "add" | "detail" | "edit";
type Result = { data: Expense[]; total: number; totalAmount: number; categoryTotals: Record<string, number>; page: number; totalPages: number; limit: number };

const money = (n: number) => new Intl.NumberFormat("uz-UZ").format(n) + " so'm";
const dateText = (s: string) => new Date(s + "T00:00:00").toLocaleDateString("uz-UZ", { day: "2-digit", month: "short", year: "numeric" });
const categoryMeta: Record<string, { icon: string; color: string; bg: string }> = {
  "Ta'lim": { icon: "📚", color: "#766cf5", bg: "#f0efff" },
  "Oziq-ovqat": { icon: "🛒", color: "#e69b42", bg: "#fff5e8" },
  "Sog'liq": { icon: "✚", color: "#e46d8d", bg: "#fff0f4" },
  "Kommunal": { icon: "💡", color: "#4ca6c8", bg: "#eaf8fc" },
  "Transport": { icon: "🚕", color: "#3cb994", bg: "#eafaf4" },
  "Ko'ngilochar": { icon: "🎬", color: "#a178d6", bg: "#f5efff" },
  "Boshqa": { icon: "📦", color: "#8790a8", bg: "#f0f2f7" }
};

function Sidebar({ view }: { view: View }) {
  return <aside className="side">
    <Link href="/" className="brand"><i>H</i><span>hisobchi</span></Link>
    <div className="nav-label">ASOSIY MENYU</div>
    <nav className="nav">
      <Link className={view === "dashboard" ? "active" : ""} href="/"><span>▦</span><span>Bosh sahifa</span></Link>
      <Link className={view === "list" || view === "detail" || view === "edit" ? "active" : ""} href="/expenses"><span>↗</span><span>Xarajatlar</span></Link>
      <Link className={view === "add" ? "active" : ""} href="/expenses/add"><span>＋</span><span>Yangi xarajat</span></Link>
    </nav>
    <div className="side-note"><b>Hisob-kitob nazoratda</b>Har bir xarajatni yozib boring va oylik byudjetingizni kuzating.</div>
  </aside>;
}

function Topbar() {
  const today = new Date().toLocaleDateString("uz-UZ", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return <div className="top"><span>{today}</span><div style={{ display: "flex", alignItems: "center", gap: 10 }}><span><b>Shaxsiy kabinet</b></span><div className="avatar">S</div></div></div>;
}

function ExpenseTable({ items, compact = false, onDelete }: { items: Expense[]; compact?: boolean; onDelete?: (id: string) => void }) {
  if (!items.length) return <div className="empty">Hozircha xarajatlar topilmadi.</div>;
  return <div className="table-scroll"><table><thead><tr><th>XARAJAT NOMI</th><th>KATEGORIYA</th><th>SANA</th><th>SUMMA</th><th></th></tr></thead><tbody>
    {items.map(e => { const m = categoryMeta[e.category] || categoryMeta.Boshqa; return <tr key={e.id}>
      <td><div className="expense-name">{e.title}</div>{e.note && <div className="note">{e.note}</div>}</td>
      <td><span className="pill" style={{ color: m.color, background: m.bg }}>{m.icon} {e.category}</span></td>
      <td className="muted">{dateText(e.date)}</td><td className="amount">{money(e.amount)}</td>
      <td><div style={{ display: "flex", gap: 10 }}><Link className="action" href={`/expenses/${e.id}`}>Ko'rish</Link>{!compact && <Link className="action" href={`/expenses/edit/${e.id}`}>Tahrir</Link>}{onDelete && <button className="action" style={{ border: 0, background: "none", cursor: "pointer" }} onClick={() => onDelete(e.id)}>O'chirish</button>}</div></td>
    </tr>; })}
  </tbody></table></div>;
}

function ExpenseForm({ id, edit = false }: { id?: string; edit?: boolean }) {
  const router = useRouter();
  const [form, setForm] = useState({ title: "", amount: "", category: categories[0], date: new Date().toISOString().slice(0, 10), note: "" });
  const [loading, setLoading] = useState(edit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { if (!edit || !id) return; fetch(`/api/expenses/${id}`).then(async r => { if (!r.ok) throw new Error("Xarajat topilmadi"); return r.json(); }).then((e: Expense) => setForm({ title: e.title, amount: String(e.amount), category: e.category, date: e.date, note: e.note || "" })).catch(e => setError(e.message)).finally(() => setLoading(false)); }, [edit, id]);
  const set = (key: string, value: string) => setForm(old => ({ ...old, [key]: value } as typeof old));
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    if (!form.title.trim() || Number(form.amount) <= 0 || !form.date) { setError("Barcha majburiy maydonlarni to'g'ri to'ldiring."); return; }
    setSaving(true);
    try {
      const res = await fetch(edit ? `/api/expenses/${id}` : "/api/expenses", { method: edit ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, amount: Number(form.amount) }) });
      const body = await res.json(); if (!res.ok) throw new Error(body.error || "Saqlashda xatolik yuz berdi");
      router.push(edit ? `/expenses/${id}` : "/expenses"); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Xatolik yuz berdi"); } finally { setSaving(false); }
  }
  if (loading) return <div className="panel loading">Yuklanmoqda...</div>;
  return <form className="panel form-panel" onSubmit={submit}>
    <div className="form-grid">
      <div className="field full"><label htmlFor="title">Xarajat nomi *</label><input id="title" required maxLength={100} placeholder="Masalan: Oziq-ovqat xaridi" value={form.title} onChange={e => set("title", e.target.value)} /></div>
      <div className="field"><label htmlFor="amount">Summa (so'm) *</label><input id="amount" required type="number" min="1" step="1" placeholder="150000" value={form.amount} onChange={e => set("amount", e.target.value)} /></div>
      <div className="field"><label htmlFor="category">Kategoriya *</label><select id="category" value={form.category} onChange={e => set("category", e.target.value)}>{categories.map(c => <option key={c}>{c}</option>)}</select></div>
      <div className="field"><label htmlFor="date">Sana *</label><input id="date" required type="date" value={form.date} onChange={e => set("date", e.target.value)} /></div>
      <div className="field full"><label htmlFor="note">Izoh</label><textarea id="note" rows={3} maxLength={300} placeholder="Qo'shimcha ma'lumot..." value={form.note} onChange={e => set("note", e.target.value)} /></div>
    </div>
    {error && <p className="error">{error}</p>}
    <div className="form-actions"><Link className="btn light" href="/expenses">Bekor qilish</Link><button className="btn primary" disabled={saving}>{saving ? "Saqlanmoqda..." : edit ? "O'zgarishlarni saqlash" : "Xarajatni qo'shish"}</button></div>
  </form>;
}

export default function ExpenseApp({ view, id }: { view: View; id?: string }) {
  const router = useRouter();
  const [items, setItems] = useState<Expense[]>([]);
  const [result, setResult] = useState<Result>({ data: [], total: 0, totalAmount: 0, categoryTotals: {}, page: 1, totalPages: 1, limit: 5 });
  const [expense, setExpense] = useState<Expense | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [sort, setSort] = useState("date-desc");
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    if (view !== "dashboard" && view !== "list") return;
    const params = new URLSearchParams({ search, category, minAmount, maxAmount, sort, page: String(page), limit: "5" });
    setLoading(true);
    fetch(`/api/expenses?${params.toString()}`).then(async r => { if (!r.ok) throw new Error("Ma'lumotlarni yuklab bo'lmadi"); return r.json(); }).then((r: Result) => { setResult(r); setItems(r.data); }).catch(() => { setItems([]); setResult(old => ({ ...old, data: [], total: 0, totalAmount: 0, categoryTotals: {} })); }).finally(() => setLoading(false));
  }, [view, search, category, minAmount, maxAmount, sort, page, refresh]);

  useEffect(() => {
    if (view !== "detail" || !id) return;
    fetch(`/api/expenses/${id}`).then(async r => { if (!r.ok) throw new Error("not-found"); return r.json(); }).then(setExpense).catch(() => setExpense(null)).finally(() => setLoading(false));
  }, [view, id, refresh]);

  const allTotal = result.totalAmount;
  const counts = result.categoryTotals;
  const maxCat = Math.max(1, ...Object.values(counts));
  const chartValues = useMemo(() => { const byDate: Record<string, number> = {}; items.forEach(e => byDate[e.date] = (byDate[e.date] || 0) + e.amount); return Object.entries(byDate).sort(([a], [b]) => a.localeCompare(b)).slice(-7); }, [items]);
  const chartMax = Math.max(1, ...chartValues.map(x => x[1]));
  async function remove(idToDelete: string) { if (!window.confirm("Ushbu xarajatni o'chirmoqchimisiz?")) return; const r = await fetch(`/api/expenses/${idToDelete}`, { method: "DELETE" }); if (r.ok) { setRefresh(x => x + 1); if (view === "detail") router.push("/expenses"); } }
  const heading = view === "dashboard" ? ["UMUMIY KO'RINISH", "Xarajatlar nazorati", "Pul qayerga ketayotganini bir joyda kuzating."] : view === "list" ? ["MOLIYAVIY RO'YXAT", "Barcha xarajatlar", "Barcha xarajatlaringizni boshqaring va tahlil qiling."] : view === "add" ? ["YANGI YOZUV", "Xarajat qo'shish", "Yangi xarajat ma'lumotlarini kiriting."] : view === "edit" ? ["TAHRIRLASH", "Xarajatni tahrirlash", "Xarajat ma'lumotlarini yangilang."] : ["XARAJAT MA'LUMOTI", "Xarajat tafsilotlari", "Tanlangan xarajat haqida batafsil ma'lumot."];

  return <div className="layout"><Sidebar view={view} /><main className="main"><Topbar />
    <div className="heading"><div><div className="eyebrow">{heading[0]}</div><h1>{heading[1]}</h1><p>{heading[2]}</p></div>
      {(view === "dashboard" || view === "list") && <Link href="/expenses/add" className="btn primary">＋ Xarajat qo'shish</Link>}
    </div>
    {view === "add" && <ExpenseForm />}
    {view === "edit" && <ExpenseForm id={id} edit />}
    {view === "detail" && (loading ? <div className="panel loading">Yuklanmoqda...</div> : !expense ? <div className="panel empty">Xarajat topilmadi. <Link className="action" href="/expenses">Ro'yxatga qaytish</Link></div> : <div className="detail-grid">
      <section className="panel"><div className="panel-head"><div><div className="panel-title">{expense.title}</div><div className="panel-sub">Xarajat #{expense.id}</div></div><span className="pill" style={{ color: categoryMeta[expense.category]?.color, background: categoryMeta[expense.category]?.bg }}>{expense.category}</span></div><div className="detail-amount">{money(expense.amount)}</div><div className="detail-row"><span className="muted">Xarajat nomi</span><b>{expense.title}</b></div><div className="detail-row"><span className="muted">Kategoriya</span><b>{expense.category}</b></div><div className="detail-row"><span className="muted">Sana</span><b>{dateText(expense.date)}</b></div><div className="detail-row"><span className="muted">Izoh</span><b>{expense.note || "—"}</b></div><div className="form-actions"><Link className="btn light" href="/expenses">Orqaga</Link><Link className="btn primary" href={`/expenses/edit/${expense.id}`}>Tahrirlash</Link><button className="btn" style={{ background: "#fff0f2", color: "#d94c5c" }} onClick={() => remove(expense.id)}>O'chirish</button></div></section>
      <section className="panel"><div className="panel-title">Keyingi qadam</div><p className="panel-sub">Xarajat ma'lumotlarini o'zgartirishingiz yoki o'chirishingiz mumkin.</p></section>
    </div>)}
    {(view === "dashboard" || view === "list") && <>
      {view === "dashboard" && <>
        <div className="stats">
          <div className="card"><div className="stat-head"><span>Jami xarajatlar</span><span className="stat-icon" style={{ background: "#f0efff", color: "#675cf6" }}>↗</span></div><div className="stat-value">{money(result.totalAmount)}</div><div className="sub">Barcha topilgan xarajatlar</div></div>
          <div className="card"><div className="stat-head"><span>Xarajatlar soni</span><span className="stat-icon" style={{ background: "#eafaf4", color: "#20b486" }}>▤</span></div><div className="stat-value">{result.total} ta</div><div className="sub">Barcha yozuvlar</div></div>
          <div className="card"><div className="stat-head"><span>O'rtacha xarajat</span><span className="stat-icon" style={{ background: "#fff5e8", color: "#e69b42" }}>◉</span></div><div className="stat-value">{money(result.total ? Math.round(result.totalAmount / result.total) : 0)}</div><div className="sub">Joriy natijalar bo'yicha</div></div>
          <div className="card"><div className="stat-head"><span>Kategoriyalar</span><span className="stat-icon" style={{ background: "#eaf8fc", color: "#4ca6c8" }}>▦</span></div><div className="stat-value">{Object.keys(counts).length} ta</div><div className="sub">Faol kategoriyalar</div></div>
        </div>
        <div className="columns">
          <section className="panel"><div className="panel-head"><div><div className="panel-title">Xarajatlar dinamikasi</div><div className="panel-sub">Oxirgi yozuvlar bo'yicha</div></div><span className="pill" style={{ background: "#f0efff", color: "#675cf6" }}>SUMMA</span></div>
            <div className="bars">{chartValues.map(([d, n]) => <div className="bar-col" key={d}><div className="bar" style={{ height: `${Math.max(5, n / chartMax * 155)}px` }} /><span className="bar-label">{d.slice(5)}</span></div>)}</div>
          </section>
          <section className="panel"><div className="panel-head"><div><div className="panel-title">Kategoriyalar bo'yicha</div><div className="panel-sub">Ko'rsatilgan xarajatlar ulushi</div></div></div>
            <div className="cat-list">{Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([name, amount]) => { const m = categoryMeta[name] || categoryMeta.Boshqa; return <div className="cat-row" key={name}><div className="cat-icon" style={{ background: m.bg, color: m.color }}>{m.icon}</div><div><div className="cat-name">{name}</div><div className="progress"><span style={{ width: `${amount / maxCat * 100}%`, background: m.color }} /></div></div><div className="cat-pct">{Math.round(amount / Math.max(1, allTotal) * 100)}%</div></div>; })}</div>
          </section>
        </div>
      </>}
      <section className="panel table-panel">
        <div className="panel-head"><div><div className="panel-title">{view === "dashboard" ? "So'nggi xarajatlar" : "Xarajatlar ro'yxati"}</div><div className="panel-sub">{result.total} ta xarajat topildi</div></div>{view === "dashboard" && <Link className="action" href="/expenses">Barchasini ko'rish →</Link>}</div>
        {view === "list" && <div style={{ padding: "17px 20px 0" }}><div className="filters">
          <input className="input search" placeholder="Xarajat nomini qidiring..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          <select className="filter" value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}><option value="">Barcha kategoriyalar</option>{categories.map(c => <option key={c}>{c}</option>)}</select>
          <input className="input" style={{ width: 130 }} type="number" min="0" placeholder="Min summa" value={minAmount} onChange={e => { setMinAmount(e.target.value); setPage(1); }} />
          <input className="input" style={{ width: 130 }} type="number" min="0" placeholder="Max summa" value={maxAmount} onChange={e => { setMaxAmount(e.target.value); setPage(1); }} />
          <select className="filter" value={sort} onChange={e => { setSort(e.target.value); setPage(1); }}><option value="date-desc">Sana: yangi → eski</option><option value="date-oldest">Sana: eski → yangi</option><option value="amount-desc">Summa: katta → kichik</option><option value="amount-asc">Summa: kichik → katta</option></select>
        </div></div>}
        {loading ? <div className="loading">Ma'lumotlar yuklanmoqda...</div> : <ExpenseTable items={items} compact={view === "dashboard"} onDelete={view === "list" ? remove : undefined} />}
        <div className="pagination"><span>{result.total ? (page - 1) * 5 + 1 : 0}–{Math.min(page * 5, result.total)} / {result.total} ta</span><div className="pages"><button className="page" disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>‹</button>{Array.from({ length: result.totalPages }, (_, i) => i + 1).map(n => <button key={n} className={`page ${page === n ? "active" : ""}`} onClick={() => setPage(n)}>{n}</button>)}<button className="page" disabled={page >= result.totalPages} onClick={() => setPage(p => Math.min(result.totalPages, p + 1))}>›</button></div></div>
      </section>
    </>}
  </main></div>;
}
