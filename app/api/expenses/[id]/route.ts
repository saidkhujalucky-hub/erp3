import { NextRequest, NextResponse } from "next/server";
import {
  categories,
  deleteExpense,
  getExpense,
  updateExpense,
  type Category,
  type Expense,
} from "@/data";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, { params }: Context) {
  const { id } = await params;
  const expense = getExpense(id);

  if (!expense) {
    return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  }

  return NextResponse.json(expense);
}

export async function PATCH(request: NextRequest, { params }: Context) {
  const { id } = await params;

  if (!getExpense(id)) {
    return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const changes: Partial<Omit<Expense, "id">> = {};

    if (body.title !== undefined) {
      const title = String(body.title).trim();

      if (!title || title.length > 100) {
        return NextResponse.json(
          { error: "Nomini to'g'ri kiriting" },
          { status: 400 }
        );
      }

      changes.title = title;
    }

    if (body.amount !== undefined) {
      const amount = Number(body.amount);

      if (!Number.isFinite(amount) || amount <= 0) {
        return NextResponse.json(
          { error: "Summa noto'g'ri" },
          { status: 400 }
        );
      }

      changes.amount = amount;
    }

    if (body.category !== undefined) {
      if (!categories.includes(body.category as Category)) {
        return NextResponse.json(
          { error: "Kategoriya noto'g'ri" },
          { status: 400 }
        );
      }

      changes.category = body.category;
    }

    if (body.date !== undefined) {
      const date = String(body.date);

      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return NextResponse.json(
          { error: "Sana noto'g'ri" },
          { status: 400 }
        );
      }

      changes.date = date;
    }

    if (body.note !== undefined) {
      changes.note = String(body.note).slice(0, 300);
    }

    const expense = updateExpense(id, changes);

    return NextResponse.json(expense);
  } catch {
    return NextResponse.json(
      { error: "Noto'g'ri so'rov" },
      { status: 400 }
    );
  }
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const { id } = await params;

  if (!deleteExpense(id)) {
    return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
