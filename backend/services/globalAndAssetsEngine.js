import YahooFinancePkg from 'yahoo-finance2';
import { fetchGoogleNewsRSS } from './aiEngines.js';

const yahooFinance =
  typeof YahooFinancePkg === 'function'
    ? new YahooFinancePkg({ suppressNotices: ['yahooSurvey'] })
    : YahooFinancePkg;

const INDIAN_INDICES = [
  { symbol: '^NSEI', name: 'NIFTY 50', tag: 'NSE Benchmark' },
  { symbol: '^BSESN', name: 'BSE SENSEX', tag: 'BSE Benchmark' },
  { symbol: '^NSEBANK', name: 'BANK NIFTY', tag: 'Banking Index' },
  { symbol: '^CNXFIN', name: 'FINNIFTY', tag: 'Financial Services' },
  { symbol: '^CNXIT', name: 'NIFTY IT', tag: 'Tech Sector' },
  { symbol: '^INDIAVIX', name: 'INDIA VIX', tag: 'Volatility Gauge' },
];

export async function fetchIndianIndicesBoard() {
  return Promise.all(
    INDIAN_INDICES.map(async (idx) => {
      try {
        const q = await yahooFinance.quote(idx.symbol);
        const price = Number((q?.regularMarketPrice || 0).toFixed(2));
        const prev = Number((q?.regularMarketPreviousClose || price).toFixed(2));
        const change = Number((q?.regularMarketChange ?? price - prev).toFixed(2));
        const percent = Number((q?.regularMarketChangePercent ?? 0).toFixed(2));
        return {
          ...idx,
          price,
          change,
          percent,
          dayHigh: Number((q?.regularMarketDayHigh || price).toFixed(2)),
          dayLow: Number((q?.regularMarketDayLow || price).toFixed(2)),
        };
      } catch {
        return { ...idx, price: 0, change: 0, percent: 0, dayHigh: 0, dayLow: 0 };
      }
    })
  );
}

const GLOBAL_SYMBOLS = [
  { symbol: '^NSEI', name: 'NIFTY 50', region: 'India' },
  { symbol: '^BSESN', name: 'BSE SENSEX', region: 'India' },
  { symbol: '^GSPC', name: 'S&P 500', region: 'US' },
  { symbol: '^IXIC', name: 'NASDAQ Composite', region: 'US' },
  { symbol: '^DJI', name: 'Dow Jones', region: 'US' },
  { symbol: '^N225', name: 'Nikkei 225', region: 'Asia' },
  { symbol: '^HSI', name: 'Hang Seng', region: 'Asia' },
  { symbol: '000001.SS', name: 'Shanghai Comp.', region: 'Asia' },
  { symbol: 'INR=X', name: 'USD / INR', region: 'Currency' },
  { symbol: 'DX-Y.NYB', name: 'Dollar Index', region: 'Currency' },
  { symbol: '^TNX', name: 'US 10Y Yield', region: 'Rates' },
];

export async function fetchGlobalMarketsAndBriefing() {
  const results = await Promise.all(
    GLOBAL_SYMBOLS.map(async (item) => {
      try {
        const q = await yahooFinance.quote(item.symbol);
        const price = Number((q?.regularMarketPrice || 0).toFixed(2));
        const prev = Number((q?.regularMarketPreviousClose || price).toFixed(2));
        const change = Number((q?.regularMarketChange ?? price - prev).toFixed(2));
        const percent = Number((q?.regularMarketChangePercent ?? 0).toFixed(2));
        return { ...item, price, change, percent };
      } catch {
        return { ...item, price: 0, change: 0, percent: 0 };
      }
    })
  );

  const sp500 = results.find((r) => r.symbol === '^GSPC');
  const nifty = results.find((r) => r.symbol === '^NSEI');
  const usdinr = results.find((r) => r.symbol === 'INR=X');
  const usTrend = (sp500?.percent || 0) >= 0 ? 'Bullish' : 'Cautious/Bearish';
  const moodScore = Math.max(15, Math.min(92, Math.round(52 + (nifty?.percent || 0) * 10 + (sp500?.percent || 0) * 6)));

  return {
    timestamp: new Date().toISOString(),
    source: 'Global Exchange Telemetry',
    marketMoodMeter: {
      score: moodScore,
      label: moodScore >= 65 ? 'GREED / BULLISH' : moodScore >= 45 ? 'NEUTRAL / BALANCED' : 'FEAR / DEFENSIVE',
    },
    indices: results,
    scenarios: {
      bullish: `Sustained FII inflows + ${usTrend} US overnight cues support upside breakout above immediate Nifty resistance.`,
      neutral: `Range-bound consolidation expected while USD/INR trades near ₹${usdinr?.price || '84.50'} ahead of macro announcements.`,
      bearish: `Elevated US 10Y yields or global profit booking could trigger intraday pullback toward key moving-average supports.`,
    },
    disclaimer: 'Scenario analysis for educational research only.',
  };
}

// Live World + India News Wire (Guaranteed live articles via Google News RSS)
const POS_TERMS = ['surge', 'gain', 'rally', 'growth', 'profit', 'record', 'bullish', 'rise', 'beat', 'high'];
const NEG_TERMS = ['fall', 'drop', 'loss', 'plunge', 'slump', 'inflation', 'war', 'cut', 'bearish', 'risk'];

export async function fetchAutoWorldNewsFeed(region = 'ALL') {
  const buckets =
    region === 'INDIA'
      ? [{ tag: 'INDIA', query: 'Indian stock market NSE Sensex RBI' }]
      : region === 'GLOBAL'
      ? [{ tag: 'GLOBAL', query: 'US stock market Wall Street Federal Reserve economy' }]
      : region === 'COMMODITIES'
      ? [{ tag: 'COMMODITIES', query: 'Crude oil gold global commodities market' }]
      : [
          { tag: 'INDIA', query: 'Indian stock market NSE Sensex RBI' },
          { tag: 'GLOBAL', query: 'Global stock market Wall Street Fed economy' },
          { tag: 'COMMODITIES', query: 'Crude oil gold commodities market' },
        ];

  const results = await Promise.all(
    buckets.map(async (b) => {
      const items = await fetchGoogleNewsRSS(b.query, 8);
      return items.map((it) => ({ ...it, region: b.tag }));
    })
  );

  const flat = results.flat().sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  const seen = new Set();
  const articles = [];

  flat.forEach((item, idx) => {
    if (seen.has(item.title)) return;
    seen.add(item.title);

    const lower = item.title.toLowerCase();
    let score = 0;
    POS_TERMS.forEach((w) => {
      if (lower.includes(w)) score++;
    });
    NEG_TERMS.forEach((w) => {
      if (lower.includes(w)) score--;
    });

    const sentiment = score > 0 ? 'POSITIVE' : score < 0 ? 'NEGATIVE' : 'NEUTRAL';

    articles.push({
      id: `news-${idx}-${item.timestamp}`,
      title: item.title,
      publisher: item.publisher,
      link: item.link,
      region: item.region,
      sentiment,
      publishedAt: item.publishedAt,
    });
  });

  return {
    updatedAt:
      new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      }) + ' IST',
    totalCaptured: articles.length,
    articles,
  };
}