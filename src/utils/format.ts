export function formatCompact(value: number): string {
  if (value === 0) return '0';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1e12) return `${sign}${(abs / 1e12).toFixed(1).replace(/\.0$/, '')}T`;
  if (abs >= 1e9) return `${sign}${(abs / 1e9).toFixed(1).replace(/\.0$/, '')}B`;
  if (abs >= 1e6) return `${sign}${(abs / 1e6).toFixed(1).replace(/\.0$/, '')}M`;
  if (abs >= 1e4) return `${sign}${(abs / 1e3).toFixed(1).replace(/\.0$/, '')}K`;
  if (Number.isInteger(abs)) return `${sign}${abs}`;
  return `${sign}${abs.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')}`;
}

export function formatCurrency(value: number): string {
  const compact = formatCompact(Math.abs(value));
  const sign = value >= 0 ? '+' : '-';
  return `${sign}$${compact}`;
}

export function formatR(value: number): string {
  const sign = value >= 0 ? '+' : '-';
  return `${sign}${Math.abs(value).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')}R`;
}

export function formatPnl(value: number): string {
  const prefix = value >= 0 ? '+' : '-';
  const abs = Math.abs(value);
  if (abs >= 1e4) return `${prefix}$${formatCompact(abs)}`;
  if (Number.isInteger(abs)) return `${prefix}$${abs}`;
  return `${prefix}$${abs.toFixed(2)}`;
}
