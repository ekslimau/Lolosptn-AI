// Format angka hasil, dipakai kartu hasil dan contoh di beranda agar angkanya selalu sama.
export function formatPercent(value: number): string {
  return value.toLocaleString("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

export function formatScore(value: number, fractionDigits?: number): string {
  return value.toLocaleString("id-ID", {
    minimumFractionDigits: fractionDigits ?? 0,
    maximumFractionDigits: fractionDigits ?? 2,
  });
}

export function formatRoundedPercent(value: number): string {
  return String(Math.round(value));
}
