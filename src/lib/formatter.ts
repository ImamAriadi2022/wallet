/**
 * Format dynamic values to Indonesian Rupiah representation (e.g. Rp150.000)
 */
export const formatCurrency = (value: number): string => {
  const abs = Math.abs(Math.round(value));
  const formatted = abs.toLocaleString("id-ID");
  return value < 0 ? `-Rp${formatted}` : `Rp${formatted}`;
};

/**
 * Format YYYY-MM-DD date strings to Indonesian long date (e.g. 15 Januari 2026)
 */
export const formatDate = (dateStr: string): string => {
  if (!dateStr) return "";
  const cleanDate = dateStr.split("T")[0];
  const parts = cleanDate.split("-");
  if (parts.length !== 3) return dateStr;
  
  const year = parts[0];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10).toString();
  
  const indonesianMonths = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  
  if (monthIdx < 0 || monthIdx > 11 || isNaN(parseInt(parts[2], 10))) return dateStr;
  
  return `${day} ${indonesianMonths[monthIdx]} ${year}`;
};

/**
 * Format YYYY-MM-DD date strings to Indonesian short date (e.g. 15 Jan 2026)
 */
export const formatShortDate = (dateStr: string): string => {
  if (!dateStr) return "";
  const cleanDate = dateStr.split("T")[0];
  const parts = cleanDate.split("-");
  if (parts.length !== 3) return dateStr;
  
  const year = parts[0];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10).toString();
  
  const indonesianMonthsShort = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agt", "Sep", "Okt", "Nov", "Des"
  ];
  
  if (monthIdx < 0 || monthIdx > 11 || isNaN(parseInt(parts[2], 10))) return dateStr;
  
  return `${day} ${indonesianMonthsShort[monthIdx]} ${year}`;
};
