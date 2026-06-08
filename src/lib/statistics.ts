import { SocialEvent } from "@/types";

export const getTotalSpending = (events: SocialEvent[]): number => {
  return events.reduce((sum, e) => sum + e.amount, 0);
};

export const getTotalEvents = (events: SocialEvent[]): number => {
  return events.length;
};

export const getAverageSpending = (events: SocialEvent[]): number => {
  if (events.length === 0) return 0;
  return getTotalSpending(events) / events.length;
};

export const getYearSpending = (events: SocialEvent[], year: number): number => {
  return events
    .filter(e => {
      const eYear = new Date(e.date).getFullYear();
      return eYear === year;
    })
    .reduce((sum, e) => sum + e.amount, 0);
};

export const getMonthSpending = (events: SocialEvent[], year: number, month: number): number => {
  return events
    .filter(e => {
      const date = new Date(e.date);
      return date.getFullYear() === year && (date.getMonth() + 1) === month;
    })
    .reduce((sum, e) => sum + e.amount, 0);
};

export const getSpendingByYear = (events: SocialEvent[]) => {
  const yearsMap: Record<string, { amount: number; count: number }> = {};
  events.forEach(e => {
    const year = e.date.split("-")[0];
    if (!yearsMap[year]) {
      yearsMap[year] = { amount: 0, count: 0 };
    }
    yearsMap[year].amount += e.amount;
    yearsMap[year].count += 1;
  });

  return Object.keys(yearsMap)
    .sort()
    .map(year => ({
      year,
      amount: yearsMap[year].amount,
      count: yearsMap[year].count,
    }));
};

export const getSpendingByCategory = (events: SocialEvent[]) => {
  const catsMap: Record<string, { amount: number; count: number }> = {};
  events.forEach(e => {
    const cat = e.category;
    if (!catsMap[cat]) {
      catsMap[cat] = { amount: 0, count: 0 };
    }
    catsMap[cat].amount += e.amount;
    catsMap[cat].count += 1;
  });

  return Object.keys(catsMap).map(name => ({
    name,
    value: catsMap[name].amount,
    count: catsMap[name].count,
  }));
};

export const getSpendingByMonth = (events: SocialEvent[], year: number) => {
  const months = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agt", "Sep", "Okt", "Nov", "Des"
  ];
  
  const monthlyData = months.map((m, index) => ({
    month: m,
    monthNum: index + 1,
    amount: 0,
    count: 0
  }));

  events.forEach(e => {
    const dateParts = e.date.split("-");
    const eYear = parseInt(dateParts[0], 10);
    const eMonth = parseInt(dateParts[1], 10);
    
    if (eYear === year) {
      const match = monthlyData.find(m => m.monthNum === eMonth);
      if (match) {
        match.amount += e.amount;
        match.count += 1;
      }
    }
  });

  return monthlyData;
};

export const getTopEvents = (events: SocialEvent[], limit: number = 10): SocialEvent[] => {
  return [...events].sort((a, b) => b.amount - a.amount).slice(0, limit);
};
