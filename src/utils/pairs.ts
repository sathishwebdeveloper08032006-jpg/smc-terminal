const PAIR_COLORS: Record<string, string> = {
  'EUR': '#3b82f6',
  'USD': '#22c55e',
  'GBP': '#ef4444',
  'JPY': '#f59e0b',
  'CHF': '#f97316',
  'AUD': '#a855f7',
  'NZD': '#64748b',
  'CAD': '#ec4899',
  'XAU': '#eab308',
  'BTC': '#f97316',
  'NAS': '#06b6d4',
  'US30': '#3b82f6',
  'SPX': '#8b5cf6',
};

export function getPairColors(pair: string): [string, string] {
  const base = pair.replace(/[/-]/g, ' ').split(' ')[0];
  const quote = pair.replace(/[/-]/g, ' ').split(' ').pop() || ''

  if (base === 'XAU') return [PAIR_COLORS['XAU'] || '#eab308', '#22c55e'];
  if (base === 'BTC') return [PAIR_COLORS['BTC'] || '#f97316', '#22c55e'];
  if (base === 'NAS' || base === 'NAS100') return [PAIR_COLORS['NAS'] || '#06b6d4', '#22c55e'];
  if (base === 'US30') return [PAIR_COLORS['US30'] || '#3b82f6', '#22c55e'];
  if (base === 'SPX' || base === 'SPX500') return [PAIR_COLORS['SPX'] || '#8b5cf6', '#22c55e'];

  const baseKey = Object.keys(PAIR_COLORS).find(k => base.startsWith(k));
  const quoteKey = Object.keys(PAIR_COLORS).find(k => quote.startsWith(k));
  return [
    baseKey ? PAIR_COLORS[baseKey] : '#6b7280',
    quoteKey ? PAIR_COLORS[quoteKey] : '#6b7280',
  ];
}

export function getPairInitials(pair: string): [string, string] {
  const parts = pair.split(/[/-]/);
  if (parts.length >= 2) {
    return [parts[0].slice(0, 3), parts[1].slice(0, 3)];
  }
  const clean = pair.replace(/[/-]/g, '');
  return [clean.slice(0, 3), clean.slice(3, 6)];
}

export function getPairLabel(pair: string): string {
  const special: Record<string, string> = {
    'XAU/USD': 'GOLD',
    'BTC/USD': 'BTC',
    'NAS100': 'NAS',
    'US30': 'DOW',
    'SPX500': 'SPX',
  };
  return special[pair] || pair;
}
