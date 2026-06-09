import { Goal } from "@/types";

export const goals: Goal[] = [
  {
    id: "g1",
    name: "Dana Nikah",
    targetAmount: 50000000,
    currentAmount: 18500000,
    deadline: "2027-12-31",
    icon: "heart",
    color: "#ec4899",
  },
  {
    id: "g2",
    name: "Dana Laptop",
    targetAmount: 15000000,
    currentAmount: 12000000,
    deadline: "2026-08-31",
    icon: "monitor",
    color: "#8b5cf6",
  },
  {
    id: "g3",
    name: "Dana Traveling",
    targetAmount: 10000000,
    currentAmount: 4500000,
    deadline: "2026-12-31",
    icon: "plane",
    color: "#3b82f6",
  },
  {
    id: "g4",
    name: "Dana Motor",
    targetAmount: 25000000,
    currentAmount: 5000000,
    deadline: "2027-06-30",
    icon: "bike",
    color: "#f97316",
  },
  {
    id: "g5",
    name: "Dana Darurat",
    targetAmount: 30000000,
    currentAmount: 15000000,
    deadline: undefined,
    icon: "shield",
    color: "#10b981",
  },
];
