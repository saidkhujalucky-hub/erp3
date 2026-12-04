import { NextRequest, NextResponse } from "next/server";
import { addExpense, categories, getExpenses, type Category } from "@/data";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const search = (p.get("search") || "").trim().toLowerCase();
  const category = p.get("category") || "";
  const min = p.get("minAmount");
  const max = p.get("maxAmount");
  const sort = p.get("sort") || "date-desc";
  const page = Math.max(1, Number(p.get("page") || 1));
  const limit = Math.max(1, Math.min(100, Number(p.get("limit") || 5)));
  let list = [...getExpenses()].filter(e =>
    (!search || e.title.toLowerCase().includes(search)) &&
    (!category || e.category === category) &&
    (!min || e.amount >= Number(min)) &&
    (!max || e.amount <= Number(max))
  );
  if (sort === "amount-asc") list.sort((a, b) => a.amount - b.amount);
  else if (sort === "amount-desc") list.sort((a, b) => b.amount - a.amount);
  else if (sort === "date-oldest") list.sort((a, b) => a.date.localeCompare(b.date));
  else list.sort((a, b) => b.date.localeCompare(a.date));
  return NextResponse.json({ data: list.slice((page - 1) * limit, page * limit), total: list.length, page, totalPages: Math.max(1, Math.ceil(list.length / limit)), limit, categories });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const amount = Number(body.amount);
    const category = body.category as Category;
    const date = String(body.date || "");
    if (!title || title.length > 100 || !Number.isFinite(amount) || amount <= 0 || !categories.includes(category) || !/^\\d{4}-\\d{2}-\\d{2}$/.test(date)) {
      return NextResponse.json({ error: "Ma'lumotlarni to'g'ri kiriting." }, { status: 400 });
    }
    return NextResponse.json(addExpense({ title, amount, category, date, note: String(body.note || "") }), { status: 201 });
  } catch {
    return NextResponse.json({ error: "Noto'g'ri so'rov." }, { status: 400 });
  }
}
