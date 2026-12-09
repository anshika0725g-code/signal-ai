export function formatINR(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return 'N/A';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(val);
}

export function formatMarketCap(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return 'N/A';
  const crores = val / 1e7;
  if (crores >= 100000) {
    return `₹${(crores / 100000).toFixed(2)} Lakh Cr`;
  }
  return `₹${crores.toLocaleString('en-IN', { maximumFractionDigits: 0 })} Cr`;
}

export function formatPercent(val: number | null | undefined, scale100 = false): string {
  if (val === null || val === undefined || Number.isNaN(val)) return 'N/A';
  const v = scale100 ? val * 100 : val;
  const sign = v > 0 ? '+' : '';
  return `${sign}${v.toFixed(2)}%`;
}
