import {
  Activity,
  BarChart3,
  CandlestickChart,
  Clock3,
  Globe,
  Newspaper,
} from "lucide-react";
import type { ToolItem } from "./types";

const TOOLS: ToolItem[] = [
  {
    title: "TradingView",
    description:
      "Institutional-grade charting workspace for market structure, execution, and advanced technical analysis.",
    url: "https://tradingview.com",
    category: "charting",
    image: "https://wellora-image-cdn.netlify.app//my-trading-strategy.jpg",
    icon: CandlestickChart,
  },
  {
    title: "Fusion Markets",
    description:
      "Low-spread forex broker designed for professional and algorithmic traders with raw ECN pricing.",
    url: "https://fusionmarkets.com",
    category: "execution",
    image: "https://wellora-image-cdn.netlify.app//fusion-markets.jpg",
    icon: Activity,
  },
  {
    title: "Binance Exchange",
    description:
      "Global crypto trading platform for spot, futures, and institutional liquidity access.",
    url: "https://binance.com",
    category: "execution",
    image: "https://wellora-image-cdn.netlify.app//binance-exchange.jpeg",
    icon: Globe,
  },
  {
    title: "Forex Factory",
    description:
      "Economic calendar, macro events, and institutional market-impact news for precision timing.",
    url: "https://forexfactory.com",
    category: "news",
    image: "https://wellora-image-cdn.netlify.app//forex-news.jpeg",
    icon: Newspaper,
  },
  {
    title: "Forex Calculator",
    description:
      "Position size, pip value, margin, and risk management calculators for professional forex traders.",
    url: "https://cashbackforex.com/tools",
    category: "execution",
    image:
      "https://images.unsplash.com/photo-1559526324-593bc073d938?q=80&w=1600&auto=format&fit=crop",
    icon: Activity,
  },
  {
    title: "Currency Strength Meter",
    description:
      "Track real-time forex currency strength, momentum, and institutional market dominance across major pairs.",
    url: "https://currencystrengthmeter.org/",
    category: "analytics",
    image: "https://currencystrengthmeter.org/csm-social.png",
    icon: BarChart3,
  },
  {
    title: "BabyPips Forex Session",
    description:
      "Track London, New York, Tokyo, and Sydney session overlaps with live clock and pip activity data.",
    url: "https://www.babypips.com/tools/forex-market-hours",
    category: "sessions",
    image: "https://bpcdn.co/packs/media/images/4da9d582186af1ea17a5.webp",
    icon: Clock3,
  },
  // {
  //   title: "Investing.com",
  //   description:
  //     "Real-time quotes, financial news, live charts, and a comprehensive economic calendar for global markets.",
  //   url: "https://investing.com",
  //   category: "news",
  //   image:
  //     "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?q=80&w=1600&auto=format&fit=crop",
  //   icon: Newspaper,
  // },
  // {
  //   title: "MyFundedFX",
  //   description:
  //     "Prop firm offering funded accounts for skilled traders. Pass the evaluation to trade firm capital.",
  //   url: "https://myfundedfx.tech",
  //   category: "prop",
  //   image:
  //     "https://images.unsplash.com/photo-1642790106117-e829e14a795f?q=80&w=1600&auto=format&fit=crop",
  //   icon: DollarSign,
  // },
  // {
  //   title: "FTMO",
  //   description:
  //     "One of the world's leading prop trading firms. Prove your skills and trade up to $200k in capital.",
  //   url: "https://ftmo.com",
  //   category: "prop",
  //   image:
  //     "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?q=80&w=1600&auto=format&fit=crop",
  //   icon: TrendingUp,
  // },
  // {
  //   title: "BabyPips School",
  //   description:
  //     "The definitive online forex education platform. Learn market structure, price action, and risk management from scratch.",
  //   url: "https://www.babypips.com/learn/forex",
  //   category: "education",
  //   image:
  //     "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=1600&auto=format&fit=crop",
  //   icon: BookOpen,
  // },
  // {
  //   title: "Myfxbook",
  //   description:
  //     "Automated forex journal and community analytics platform. Track, analyze, and share trading performance.",
  //   url: "https://myfxbook.com",
  //   category: "analytics",
  //   image:
  //     "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1600&auto=format&fit=crop",
  //   icon: BarChart3,
  // },
  // {
  //   title: "Position Size Calculator",
  //   description:
  //     "Instantly calculate your ideal position size based on account equity, risk percentage, and stop-loss distance.",
  //   url: "https://www.myfxbook.com/forex-calculators/position-size",
  //   category: "execution",
  //   image:
  //     "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?q=80&w=1600&auto=format&fit=crop",
  //   icon: Zap,
  // },
  // {
  //   title: "Trader Made",
  //   description:
  //     "Institutional-grade market data, signals, and sentiment tools for professional currency traders.",
  //   url: "https://tradermade.com",
  //   category: "analytics",
  //   image:
  //     "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?q=80&w=1600&auto=format&fit=crop",
  //   icon: Brain,
  // },
];

export default TOOLS;
