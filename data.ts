export type Category =
  | "Ta'lim"
  | "Oziq-ovqat"
  | "Sog'liq"
  | "Kommunal"
  | "Transport"
  | "Ko'ngilochar"
  | "Boshqa";

export type Expense = {
  id: string;
  title: string;
  amount: number;
  category: Category;
  date: string;
  note?: string;
};

export const categories: Category[] = [
  "Ta'lim",
  "Oziq-ovqat",
  "Sog'liq",
  "Kommunal",
  "Transport",
  "Ko'ngilochar",
  "Boshqa",
];

const rows: Omit<Expense, "id">[] = [
  { title: "Kurs uchun oylik to'lov", amount: 1200000, category: "Ta'lim", date: "2026-12-02" },
  { title: "Supermarket xaridi", amount: 485000, category: "Oziq-ovqat", date: "2026-12-01" },
  { title: "Internet to'lovi", amount: 89000, category: "Kommunal", date: "2026-11-30" },
  { title: "Taksi", amount: 42000, category: "Transport", date: "2026-11-29" },
  { title: "Dorixona", amount: 156000, category: "Sog'liq", date: "2026-11-28" },
  { title: "Kinoteatr", amount: 75000, category: "Ko'ngilochar", date: "2026-11-27" },
  { title: "Ingliz tili kitobi", amount: 135000, category: "Ta'lim", date: "2026-11-26" },
  { title: "Oziq-ovqat", amount: 210000, category: "Oziq-ovqat", date: "2026-11-25" },
  { title: "Elektr energiyasi", amount: 112000, category: "Kommunal", date: "2026-11-24" },
  { title: "Avtobus kartasi", amount: 50000, category: "Transport", date: "2026-11-23" },
  { title: "Shifokor qabuli", amount: 180000, category: "Sog'liq", date: "2026-11-22" },
  { title: "Kafe", amount: 96000, category: "Oziq-ovqat", date: "2026-11-21" },
  { title: "Online kurs", amount: 320000, category: "Ta'lim", date: "2026-11-20" },
  { title: "Mobil aloqa", amount: 55000, category: "Kommunal", date: "2026-11-19" },
  { title: "Futbol", amount: 65000, category: "Ko'ngilochar", date: "2026-11-18" },
  { title: "Kiyim", amount: 390000, category: "Boshqa", date: "2026-11-17" },
  { title: "Tushlik", amount: 68000, category: "Oziq-ovqat", date: "2026-11-16" },
  { title: "Metro", amount: 18000, category: "Transport", date: "2026-11-15" },
  { title: "Vitaminlar", amount: 92000, category: "Sog'liq", date: "2026-11-14" },
  { title: "Matematika darsligi", amount: 145000, category: "Ta'lim", date: "2026-11-13" },
  { title: "Gaz to'lovi", amount: 76000, category: "Kommunal", date: "2026-11-11" },
  { title: "Sovg'a", amount: 190000, category: "Boshqa", date: "2026-11-10" },
  { title: "Taksi", amount: 51000, category: "Transport", date: "2026-11-09" },
  { title: "Meva-sabzavot", amount: 118000, category: "Oziq-ovqat", date: "2026-11-08" },
  { title: "Sport zal", amount: 220000, category: "Sog'liq", date: "2026-11-07" },
  { title: "Dasturlash kitobi", amount: 175000, category: "Ta'lim", date: "2026-11-06" },
  { title: "Uy-ro'zg'or buyumlari", amount: 205000, category: "Boshqa", date: "2026-11-05" },
  { title: "Elektr energiyasi", amount: 98000, category: "Kommunal", date: "2026-11-04" },
  { title: "Avtobus", amount: 12000, category: "Transport", date: "2026-11-03" },
  { title: "Kofe", amount: 32000, category: "Oziq-ovqat", date: "2026-11-02" },
  { title: "Muzey", amount: 35000, category: "Ko'ngilochar", date: "2026-11-01" },
  { title: "Kurs to'lovi", amount: 280000, category: "Ta'lim", date: "2026-10-30" },
  { title: "Suv to'lovi", amount: 28000, category: "Kommunal", date: "2026-10-29" },
  { title: "Tibbiy tekshiruv", amount: 165000, category: "Sog'liq", date: "2026-10-28" },
  { title: "Kafe", amount: 85000, category: "Oziq-ovqat", date: "2026-10-27" },
  { title: "Yo'l kira", amount: 22000, category: "Transport", date: "2026-10-26" },
];

export const expenses: Expense[] = rows.map((expense, index) => ({
  ...expense,
  id: String(index + 1),
}));

let nextId = expenses.length + 1;

export function getExpenses() {
  return expenses;
}

export function getExpense(id: string) {
  return expenses.find((expense) => expense.id === id);
}

export function addExpense(expense: Omit<Expense, "id">) {
  const newExpense = { ...expense, id: String(nextId++) };
  expenses.unshift(newExpense);
  return newExpense;
}

export function updateExpense(
  id: string,
  changes: Partial<Omit<Expense, "id">>
) {
  const index = expenses.findIndex((expense) => expense.id === id);

  if (index === -1) {
    return undefined;
  }

  expenses[index] = { ...expenses[index], ...changes };

  return expenses[index];
}

export function deleteExpense(id: string) {
  const index = expenses.findIndex((expense) => expense.id === id);

  if (index === -1) {
    return false;
  }

  expenses.splice(index, 1);

  return true;
}
