import { NextRequest, NextResponse } from "next/server";
import { categories, deleteExpense, getExpense, updateExpense, type Category } from "@/data";

type Context = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Context) {
  const { id } = await params;
  const expense = getExpense(id);
  return expense ? NextResponse.json(expense) : NextResponse.json({ error: "Topilmadi" }, { status: 404 });
}

export async function PATCH(req: NextRequest, { params }: Context) {
  const { id } = await params;
  if (!getExpense(id)) return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  try {
    const body = await req.json();
    const patch: Record<string, unknown> = {};
    if (body.title !== undefined) {
      const title = String(body.title).trim();
      if (!title || title.length > 100) return NextResponse.json({ error: "Nomini to'g'ri kiriting" }, { status: 400 });
      patch.title = title;
    }
    if (body.amount !== undefined) {
      if (!Number.isFinite(Number(body.amount)) || Number(body.amount) <= 0) return NextResponse.json({ error: "Summa noto'g'ri" }, { status: 400 });
      patch.amount = Number(body.amount);
    }
    if (body.category !== undefined) {
      if (!categories.includes(body.category as Category)) return NextResponse.json({ error: "Kategoriya noto'g'ri" }, { status: 400 });
      patch.category = body.category;
    }
    if (body.date !== undefined) {
      if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(String(body.date))) return NextResponse.json({ error: "Sana noto'g'ri" }, { status: 400 });
      patch.date = body.date;
    }
    if (body.note !== undefined) patch.note = String(body.note).slice(0, 300);
    const updated = updateExpense(id, patch);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Noto'g'ri so'rov" }, { status: 400 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Context) {
  const { id } = await params;
  return deleteExpense(id) ? NextResponse.json({ success: true }) : NextResponse.json({ error: "Topilmadi" }, { status: 404 });
}
