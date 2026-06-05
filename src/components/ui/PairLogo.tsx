import { motion } from 'framer-motion';
import { CircleFlag } from 'react-circle-flags';
import { TradeFlagIcon } from 'global-trade-react-icon';

import {
  CURRENCY_TO_COUNTRY,
} from '../../types/journal';

interface PairLogoProps {
  pair: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: 20,
  md: 26,
  lg: 34,
};

type InstrumentType =
  | 'forex'
  | 'crypto'
  | 'commodity'
  | 'index'
  | 'stock'
  | 'unknown';

const FOREX_CURRENCIES = [
  'EUR',
  'USD',
  'GBP',
  'JPY',
  'CHF',
  'AUD',
  'NZD',
  'CAD',
  'SGD',
  'HKD',
  'NOK',
  'SEK',
  'DKK',
  'ZAR',
  'MXN',
  'PLN',
  'TRY',
  'CZK',
];

const QUOTES = [
  'USDT',
  'USD',
  'BTC',
  'ETH',
  'EUR',
  'JPY',
  'GBP',
  'AUD',
  'CAD',
  'CHF',
];

function cleanPair(pair: string) {
  return pair
    .toUpperCase()
    .replace(/[/-]/g, '')
    .trim();
}

function parsePair(pair: string): {
  base: string;
  quote: string;
} {
  const clean = cleanPair(pair);

  for (const quote of QUOTES) {
    if (clean.endsWith(quote)) {
      return {
        base: clean.slice(
          0,
          clean.length - quote.length
        ),
        quote,
      };
    }
  }

  return {
    base: clean,
    quote: '',
  };
}

function detectInstrumentType(
  pair: string
): InstrumentType {
  const upper = cleanPair(pair);

  const { base, quote } =
    parsePair(pair);

  if (
    /^(US30|NAS100|SPX500|US2000|DJ30|NDX100|DAX|FTSE|NIKKEI|HSI|ASX)/.test(
      upper
    )
  ) {
    return 'index';
  }

  if (
    /^(XAU|XAG|USOIL|UKOIL|XPT|XPD)/.test(
      upper
    )
  ) {
    return 'commodity';
  }

  if (
    /^(BTC|ETH|SOL|XRP|BNB|DOGE|LTC|ADA|DOT|MATIC|AVAX|LINK|UNI|ATOM|FIL|NEAR|AAVE|WIF)/.test(
      upper
    )
  ) {
    return 'crypto';
  }

  if (
    FOREX_CURRENCIES.includes(base) &&
    FOREX_CURRENCIES.includes(quote)
  ) {
    return 'forex';
  }

  if (/^[A-Z]{1,5}$/.test(upper)) {
    return 'stock';
  }

  return 'unknown';
}

function getTradeIconSymbol(
  pair: string,
  base: string
) {
  const upper = cleanPair(pair);

  if (
    upper.startsWith('US30') ||
    upper.startsWith('DJ30')
  ) {
    return 'DJI';
  }

  if (upper.startsWith('XAU')) return 'XAU';
  if (upper.startsWith('XAG')) return 'XAG';
  if (upper.startsWith('XPT')) return 'XPT';
  if (upper.startsWith('XPD')) return 'XPD';

  if (
    upper.startsWith('USOIL') ||
    upper.startsWith('UKOIL')
  ) {
    return 'OIL';
  }

  return base || upper;
}

function IndexBadge({
  label,
  size,
  bg,
}: {
  label: string;
  size: number;
  bg: string;
}) {
  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.08 }}
      transition={{ type: 'spring', damping: 20, stiffness: 300 }}
      className="
        rounded-full
        flex
        items-center
        justify-center
        font-bold
        shrink-0
        text-white
        pair-badge-glow
      "
      style={{
        width: size,
        height: size,
        fontSize: size * 0.34,
        background: bg,
      }}
    >
      {label}
    </motion.div>
  );
}

export function PairLogo({
  pair,
  size = 'md',
}: PairLogoProps) {
  const px = sizeMap[size];

  const { base, quote } =
    parsePair(pair);

  const instrumentType =
    detectInstrumentType(pair);

  const baseCountry =
    CURRENCY_TO_COUNTRY[base];

  const quoteCountry =
    CURRENCY_TO_COUNTRY[quote];

  const iconSymbol =
    getTradeIconSymbol(pair, base);

  if (
    instrumentType === 'index'
  ) {
    const upper =
      cleanPair(pair);

    let label = 'IDX';

    let bg = '#2563eb';

    if (
      upper.startsWith('NAS100') ||
      upper.startsWith('NDX100') ||
      upper.startsWith('NASDAQ')
    ) {
      label = '100';
      bg = '#0ea5e9';
    }

    else if (
      upper.startsWith('SPX500') ||
      upper.startsWith('SPX')
    ) {
      label = '500';
      bg = '#ef4444';
    }

    else if (
      upper.startsWith('US30') ||
      upper.startsWith('DJ30') ||
      upper.startsWith('DJI')
    ) {
      label = '30';
      bg = '#0ea5e9';
    }

    else if (
      upper.startsWith('DAX')
    ) {
      label = '40';
      bg = '#4f46e5';
    }

    else if (
      upper.startsWith('FTSE')
    ) {
      label = '100';
      bg = '#2563eb';
    }

    else if (
      upper.startsWith('NIKKEI')
    ) {
      label = '225';
      bg = '#ec4899';
    }

    else if (
      upper.startsWith('HSI')
    ) {
      label = '50';
      bg = '#eab308';
    }

    else if (
      upper.startsWith('ASX')
    ) {
      label = '200';
      bg = '#f97316';
    }

    return (
      <IndexBadge
        label={label}
        size={px}
        bg={bg}
      />
    );
  }

  if (
    instrumentType === 'forex' &&
    baseCountry &&
    quoteCountry
  ) {
    return (
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.08 }}
        transition={{ type: 'spring', damping: 22, stiffness: 280 }}
        className="relative shrink-0"
        style={{
          width: px + 8,
          height: px,
        }}
      >
        <CircleFlag
          countryCode={baseCountry}
          width={px }
          height={px}
        />

        <div
          className="
            absolute
            -bottom-0.5
            -right-0.5
            rounded-full
            overflow-hidden
            border-2 border-[#0d0f1a]
            shadow-[0_0_8px_rgba(0,0,0,0.5)]
          "
          style={{
            width: px * 0.7,
            height: px * 0.7,
          }}
        >
          <CircleFlag
            countryCode={quoteCountry}
            width={px * 0.7}
            height={px * 0.7}
          />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.08 }}
      transition={{ type: 'spring', damping: 22, stiffness: 280 }}
      className="
        rounded-full
        overflow-hidden
        shrink-0
        pair-logo-generic
        flex items-center justify-center
      "
      style={{
        width: px,
        height: px,
      }}
    >
      <TradeFlagIcon
        icon={iconSymbol}
        style={{
          width: `${px}px`,
          height: `${px}px`,
        }}
      />
    </motion.div>
  );
}
