# Hisobchi — Expense Manager

Next.js 15, React 19 va TypeScript asosidagi xarajatlarni boshqarish ilovasi.

## Tekshiruv

Har bir push va pull request uchun GitHub Actions `npm run build` orqali production yig'ilishini tekshiradi.

## Ishga tushirish

```bash
npm install
npm run dev
```

Brauzerda http://localhost:3000 manzilini oching.

## Imkoniyatlar

- Xarajatlarni qo'shish, ko'rish, tahrirlash va o'chirish
- Nomi bo'yicha qidirish
- Kategoriya va summa oralig'i bo'yicha filtrlash
- Sana yoki summa bo'yicha saralash
- Har sahifada 5 ta yozuv bilan pagination
- Dashboard statistikasi va kategoriyalar bo'yicha ko'rinish
- Next.js App Router API: GET/POST /api/expenses va GET/PATCH/DELETE /api/expenses/[id]

## Ma'lumotlar

Imtihon talabi bo'yicha ma'lumotlar `data.ts` ichidagi vaqtinchalik massivda saqlanadi. Server qayta ishga tushganda yoki serverless instance almashganda ma'lumotlar tiklanishi mumkin; doimiy ma'lumotlar bazasi ishlatilmaydi.
