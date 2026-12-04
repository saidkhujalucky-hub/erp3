import { NextRequest, NextResponse } from "next/server";
import { addExpense, categories, getExpenses, type Category } from "@/data";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const search = (params.get("search") || "").trim().toLowerCase();
  const category = params.get("category") || "";
  const minAmount = params.get("minAmount");
  const maxAmount = params.get("maxAmount");
  const sort = params.get("sort") || "date-desc";
  const requestedPage = Number(params.get("page") || 1);
  const requestedLimit = Number(params.get("limit") || 5);
  const page = Number.isFinite(requestedPage) ? Math.max(1, Math.floor(requestedPage)) : 1;
  const limit = Number.isFinite(requestedLimit) ? Math.max(1, Math.min(100, Math.floor(requestedLimit))) : 5;

  let expenses = getExpenses().filter((expense) => {
    const matchesSearch = !search || expense.title.toLowerCase().includes(search);
    const matchesCategory = !category || expense.category === category;
    const matchesMin = !minAmount || expense.amount >= Number(minAmount);
    const matchesMax = !maxAmount || expense.amount <= Number(maxAmount);

    return matchesSearch && matchesCategory && matchesMin && matchesMax;
  });

  if (sort === "amount-asc") {
    expenses.sort((a, b) => a.amount - b.amount);
  } else if (sort === "amount-desc") {
    expenses.sort((a, b) => b.amount - a.amount);
  } else if (sort === "date-oldest") {
    expenses.sort((a, b) => a.date.localeCompare(b.date));
  } else {
    expenses.sort((a, b) => b.date.localeCompare(a.date));
  }

  const total = expenses.length;
  const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const categoryTotals = expenses.reduce<Record<string, number>>((totals, expense) => {
    totals[expense.category] = (totals[expense.category] || 0) + expense.amount;
    return totals;
  }, {});
  const start = (page - 1) * limit;

  return NextResponse.json({
    data: expenses.slice(start, start + limit),
    total,
    totalAmount,
    categoryTotals,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    limit,
    categories,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    const amount = Number(body.amount);
    const category = body.category as Category;
    const date = String(body.date || "");
    const note = String(body.note || "");

    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date);

    if (
      !title ||
      title.length > 100 ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !categories.includes(category) ||
      !validDate
    ) {
      return NextResponse.json(
        { error: "Ma'lumotlarni to'g'ri kiriting." },
        { status: 400 }
      );
    }

    const expense = addExpense({ title, amount, category, date, note });

    return NextResponse.json(expense, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Noto'g'ri so'rov." },
      { status: 400 }
    );
  }
}
