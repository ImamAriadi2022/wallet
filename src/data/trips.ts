import { Trip } from "@/types";

export const trips: Trip[] = [
  {
    id: "tr1",
    name: "Bandung 2026",
    budget: 3000000,
    spent: 1250000,
    savings: 3000000,
    status: "Active",
    startDate: "2026-03-10",
    endDate: "2026-03-13",
    destination: "Bandung",
  },
  {
    id: "tr2",
    name: "Jakarta 2027",
    budget: 5000000,
    spent: 0,
    savings: 1500000,
    status: "Saving",
    startDate: "2027-01-15",
    endDate: "2027-01-18",
    destination: "Jakarta",
  },
  {
    id: "tr3",
    name: "Bali 2028",
    budget: 10000000,
    spent: 2000000,
    savings: 10000000,
    status: "Completed",
    startDate: "2028-06-20",
    endDate: "2028-06-25",
    destination: "Bali",
  },
];

export const getTripProgress = (trip: Trip) =>
  trip.budget > 0 ? Math.round((trip.spent / trip.budget) * 100) : 0;
