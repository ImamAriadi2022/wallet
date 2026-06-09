import { Transaction } from "@/types";

export const transactions: Transaction[] = [
  {
    id: "t1",
    accountId: "dana",
    category: "Gaji",
    title: "Gaji Bulanan",
    amount: 8500000,
    type: "INCOME",
    date: "2026-06-01",
  },
  {
    id: "t2",
    accountId: "dana",
    category: "Freelance",
    title: "Project Website",
    amount: 2500000,
    type: "INCOME",
    date: "2026-06-05",
  },
  {
    id: "t3",
    accountId: "cash-wallet",
    category: "Makanan",
    title: "Makan Siang",
    amount: 35000,
    type: "EXPENSE",
    date: "2026-06-01",
  },
  {
    id: "t4",
    accountId: "gopay",
    category: "Minuman",
    title: "Kopi Kenangan",
    amount: 25000,
    type: "EXPENSE",
    date: "2026-06-02",
  },
  {
    id: "t5",
    accountId: "dana",
    category: "Transportasi",
    title: "Gojek ke Kantor",
    amount: 15000,
    type: "EXPENSE",
    date: "2026-06-02",
  },
  {
    id: "t6",
    accountId: "cash-wallet",
    category: "Rokok",
    title: "Surya 16",
    amount: 36000,
    type: "EXPENSE",
    date: "2026-06-03",
  },
  {
    id: "t7",
    accountId: "dana",
    category: "Belanja",
    title: "Belanja Bulanan",
    amount: 350000,
    type: "EXPENSE",
    date: "2026-06-04",
  },
  {
    id: "t8",
    accountId: "gopay",
    category: "Hiburan",
    title: "Netflix Subscription",
    amount: 65000,
    type: "EXPENSE",
    date: "2026-06-05",
  },
  {
    id: "t9",
    accountId: "dana",
    category: "Tagihan",
    title: "Listrik PLN",
    amount: 250000,
    type: "EXPENSE",
    date: "2026-06-06",
  },
  {
    id: "t10",
    accountId: "dana",
    category: "Internet & Pulsa",
    title: "IndiHome",
    amount: 320000,
    type: "EXPENSE",
    date: "2026-06-07",
  },
  {
    id: "t11",
    accountId: "cash-wallet",
    category: "Makanan",
    title: "Makan Malam",
    amount: 45000,
    type: "EXPENSE",
    date: "2026-06-07",
  },
  {
    id: "t12",
    accountId: "dana",
    category: "Gaji",
    title: "Bonus Project",
    amount: 3000000,
    type: "INCOME",
    date: "2026-05-15",
  },
  {
    id: "t13",
    accountId: "dana",
    category: "Freelance",
    title: "UI Design",
    amount: 1500000,
    type: "INCOME",
    date: "2026-05-20",
  },
  {
    id: "t14",
    accountId: "seabank",
    category: "Dividen",
    title: "Dividen Saham",
    amount: 350000,
    type: "INCOME",
    date: "2026-05-25",
  },
  {
    id: "t15",
    accountId: "cash-wallet",
    category: "Makanan",
    title: "Sarapan Pagi",
    amount: 15000,
    type: "EXPENSE",
    date: "2026-05-28",
  },
  {
    id: "t16",
    accountId: "dana",
    category: "Kesehatan",
    title: "Obat Batuk",
    amount: 45000,
    type: "EXPENSE",
    date: "2026-05-28",
  },
  {
    id: "t17",
    accountId: "dana",
    category: "Transportasi",
    title: "Bensin Motor",
    amount: 50000,
    type: "EXPENSE",
    date: "2026-05-29",
  },
  {
    id: "t18",
    accountId: "gopay",
    category: "Makanan",
    title: "Bakso Langganan",
    amount: 25000,
    type: "EXPENSE",
    date: "2026-05-30",
  },
  {
    id: "t19",
    accountId: "cash-wallet",
    category: "Belanja",
    title: "Alat Tulis",
    amount: 85000,
    type: "EXPENSE",
    date: "2026-05-30",
  },
  {
    id: "t20",
    accountId: "dana",
    category: "Gaji",
    title: "Gaji Bulanan",
    amount: 8500000,
    type: "INCOME",
    date: "2026-05-01",
  },
  {
    id: "t21",
    accountId: "dana",
    category: "Hadiah",
    title: "Hadiah Ulang Tahun",
    amount: 500000,
    type: "INCOME",
    date: "2026-04-10",
  },
  {
    id: "t22",
    accountId: "cash-wallet",
    category: "Transportasi",
    title: "Parkir",
    amount: 5000,
    type: "EXPENSE",
    date: "2026-04-15",
  },
  {
    id: "t23",
    accountId: "dana",
    category: "Hiburan",
    title: "Tiket Film",
    amount: 50000,
    type: "EXPENSE",
    date: "2026-04-18",
  },
  {
    id: "t24",
    accountId: "dana",
    category: "Pendidikan",
    title: "Kursus Online",
    amount: 200000,
    type: "EXPENSE",
    date: "2026-04-20",
  },
  {
    id: "t25",
    accountId: "dana",
    category: "Rumah Tangga",
    title: "Perbaikan Kran",
    amount: 150000,
    type: "EXPENSE",
    date: "2026-04-22",
  },
];

export const getIncomeTransactions = () =>
  transactions.filter((t) => t.type === "INCOME");

export const getExpenseTransactions = () =>
  transactions.filter((t) => t.type === "EXPENSE");

export const getTotalIncome = () =>
  getIncomeTransactions().reduce((sum, t) => sum + t.amount, 0);

export const getTotalExpense = () =>
  getExpenseTransactions().reduce((sum, t) => sum + t.amount, 0);

export const getMonthlyIncome = (year: number, month: number) =>
  transactions
    .filter((t) => {
      const d = t.date.split("-");
      return parseInt(d[0]) === year && parseInt(d[1]) === month && t.type === "INCOME";
    })
    .reduce((sum, t) => sum + t.amount, 0);

export const getMonthlyExpense = (year: number, month: number) =>
  transactions
    .filter((t) => {
      const d = t.date.split("-");
      return parseInt(d[0]) === year && parseInt(d[1]) === month && t.type === "EXPENSE";
    })
    .reduce((sum, t) => sum + t.amount, 0);
