import { SocialEvent } from "@/types";
import { formatCurrency } from "./formatter";

export interface InsightItem {
  id: string;
  type: "success" | "warning" | "info" | "primary";
  title: string;
  description: string;
}

export interface CityCostRanking {
  city: string;
  amount: number;
  count: number;
  percentage: number;
}

export interface CategoryPercentage {
  category: string;
  amount: number;
  percentage: number;
  count: number;
}

/**
 * Generate automatic insights from events data
 */
export const generateInsights = (events: SocialEvent[]): InsightItem[] => {
  if (events.length === 0) return [];

  const insights: InsightItem[] = [];

  // 1. Acara yang paling sering dihadiri
  const categoryCounts: Record<string, number> = {};
  events.forEach(e => {
    categoryCounts[e.category] = (categoryCounts[e.category] || 0) + 1;
  });
  let mostFrequentCategory = "";
  let maxCatCount = 0;
  Object.entries(categoryCounts).forEach(([cat, count]) => {
    if (count > maxCatCount) {
      maxCatCount = count;
      mostFrequentCategory = cat;
    }
  });
  
  if (mostFrequentCategory) {
    insights.push({
      id: "freq-category",
      type: "primary",
      title: "Acara Paling Sering Dihadiri",
      description: `Acara yang paling sering dihadiri adalah ${mostFrequentCategory} dengan total ${maxCatCount} kali kehadiran.`
    });
  }

  // 2. Tahun paling aktif
  const yearCounts: Record<string, number> = {};
  events.forEach(e => {
    const year = e.date.split("-")[0];
    yearCounts[year] = (yearCounts[year] || 0) + 1;
  });
  let mostActiveYear = "";
  let maxYearCount = 0;
  Object.entries(yearCounts).forEach(([year, count]) => {
    if (count > maxYearCount) {
      maxYearCount = count;
      mostActiveYear = year;
    }
  });

  if (mostActiveYear) {
    insights.push({
      id: "active-year",
      type: "success",
      title: "Tahun Paling Aktif",
      description: `Tahun paling aktif menghadiri acara sosial adalah ${mostActiveYear} dengan total ${maxYearCount} undangan.`
    });
  }

  // 3. Bulan paling boros (diakumulasikan)
  const monthSpending: Record<string, number> = {};
  const monthNames = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  events.forEach(e => {
    const monthIndex = parseInt(e.date.split("-")[1], 10) - 1;
    const monthName = monthNames[monthIndex];
    monthSpending[monthName] = (monthSpending[monthName] || 0) + e.amount;
  });
  let peakMonth = "";
  let maxMonthSpending = 0;
  Object.entries(monthSpending).forEach(([month, amt]) => {
    if (amt > maxMonthSpending) {
      maxMonthSpending = amt;
      peakMonth = month;
    }
  });

  if (peakMonth) {
    insights.push({
      id: "peak-month",
      type: "warning",
      title: "Bulan Paling Boros",
      description: `Bulan dengan akumulasi pengeluaran amplop terbesar adalah ${peakMonth} dengan total pengeluaran mencapai ${formatCurrency(maxMonthSpending)}.`
    });
  }

  // 4. Nominal rata-rata amplop
  const totalAmount = events.reduce((sum, e) => sum + e.amount, 0);
  const avgAmount = totalAmount / events.length;
  insights.push({
    id: "avg-envelope",
    type: "info",
    title: "Rata-rata Amplop",
    description: `Nominal rata-rata amplop yang kamu berikan per acara adalah ${formatCurrency(avgAmount)}.`
  });

  // 5. Total uang sosial
  insights.push({
    id: "total-social",
    type: "success",
    title: "Total Pengeluaran Sosial",
    description: `Total uang sosial yang sudah dikeluarkan selama perjalanan ini mencapai ${formatCurrency(totalAmount)}.`
  });

  // 6. Tempat paling sering dikunjungi
  const locationCounts: Record<string, number> = {};
  events.forEach(e => {
    locationCounts[e.location] = (locationCounts[e.location] || 0) + 1;
  });
  let favoriteCity = "";
  let maxCityCount = 0;
  Object.entries(locationCounts).forEach(([city, count]) => {
    if (count > maxCityCount) {
      maxCityCount = count;
      favoriteCity = city;
    }
  });

  if (favoriteCity) {
    insights.push({
      id: "freq-city",
      type: "info",
      title: "Pusat Hubungan Sosial",
      description: `Kota dengan frekuensi kunjungan sosial tertinggi adalah ${favoriteCity} (${maxCityCount} kali).`
    });
  }

  return insights;
};

/**
 * Calculates friendship cost statistics
 */
export const getFriendshipMetrics = (events: SocialEvent[]) => {
  if (events.length === 0) {
    return {
      totalSocialCost: 0,
      avgCostPerYear: 0,
      avgCostPerMonth: 0,
      categoryPercentages: [],
      cityRankings: []
    };
  }

  const totalSocialCost = events.reduce((sum, e) => sum + e.amount, 0);

  // Extract unique years
  const years = new Set(events.map(e => e.date.split("-")[0]));
  const uniqueYearsCount = Math.max(years.size, 1);
  const avgCostPerYear = totalSocialCost / uniqueYearsCount;

  // Calculate month span
  let avgCostPerMonth = 0;
  const dates = events.map(e => new Date(e.date).getTime());
  const minDate = new Date(Math.min(...dates));
  const maxDate = new Date(Math.max(...dates));
  
  const yearDiff = maxDate.getFullYear() - minDate.getFullYear();
  const monthDiff = maxDate.getMonth() - minDate.getMonth();
  const totalMonths = Math.max(yearDiff * 12 + monthDiff + 1, 1);
  avgCostPerMonth = totalSocialCost / totalMonths;

  // Category percentages
  const catAmounts: Record<string, { amount: number; count: number }> = {};
  events.forEach(e => {
    if (!catAmounts[e.category]) {
      catAmounts[e.category] = { amount: 0, count: 0 };
    }
    catAmounts[e.category].amount += e.amount;
    catAmounts[e.category].count += 1;
  });

  const categoryPercentages: CategoryPercentage[] = Object.entries(catAmounts)
    .map(([category, data]) => ({
      category,
      amount: data.amount,
      count: data.count,
      percentage: (data.amount / totalSocialCost) * 100
    }))
    .sort((a, b) => b.amount - a.amount);

  // City rankings
  const cityAmounts: Record<string, { amount: number; count: number }> = {};
  events.forEach(e => {
    if (!cityAmounts[e.location]) {
      cityAmounts[e.location] = { amount: 0, count: 0 };
    }
    cityAmounts[e.location].amount += e.amount;
    cityAmounts[e.location].count += 1;
  });

  const cityRankings: CityCostRanking[] = Object.entries(cityAmounts)
    .map(([city, data]) => ({
      city,
      amount: data.amount,
      count: data.count,
      percentage: (data.amount / totalSocialCost) * 100
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    totalSocialCost,
    avgCostPerYear,
    avgCostPerMonth,
    categoryPercentages,
    cityRankings
  };
};
