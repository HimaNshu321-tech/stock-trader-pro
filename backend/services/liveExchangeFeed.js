import YahooFinancePkg from 'yahoo-finance2';

const yahooFinance =
  typeof YahooFinancePkg === 'function'
    ? new YahooFinancePkg({ suppressNotices: ['yahooSurvey'] })
    : YahooFinancePkg;

// Cache NSE session cookies for direct https://www.nseindia.com/api calls
let nseCookieCache = '';
let nseCookieExpiry = 0;

const NSE_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  Accept: 'application/json, text/plain, */*',
  'Accept-Language': 'en-US,en;q=0.9',
  Referer: 'https://www.nseindia.com/',
};

// 1. Acquire official NSE India session cookie
async function getNSESessionCookie() {
  if (nseCookieCache && Date.now() < nseCookieExpiry) {
    return nseCookieCache;
  }
  try {
    const res = await fetch('https://www.nseindia.com', {
      headers: NSE_HEADERS,
    });
    const rawCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
    if (rawCookies.length > 0) {
      nseCookieCache = rawCookies.map((c) => c.split(';')[0]).join('; ');
      nseCookieExpiry = Date.now() + 4 * 60 * 1000; // Refresh cookie every 4 mins
    }
  } catch {
    // Fallback to Yahoo Finance NSE/BSE feed if NSE blocks direct request
  }
  return nseCookieCache;
}

// 2. Fetch Direct Real-Time Quote from NSE India Official API
export async function fetchDirectNSEQuote(symbol) {
  const cleanSymbol = symbol.replace('.NS', '').toUpperCase();
  try {
    const cookie = await getNSESessionCookie();
    const url = `https://www.nseindia.com/api/quote-equity?symbol=${encodeURIComponent(cleanSymbol)}`;
    const res = await fetch(url, {
      headers: {
        ...NSE_HEADERS,
        Cookie: cookie,
      },
    });

    if (!res.ok) throw new Error(`NSE HTTP ${res.status}`);
    const data = await res.json();
    const pInfo = data?.priceInfo;
    if (!pInfo || !pInfo.lastPrice) throw new Error('Invalid NSE payload');

    const price = Number(pInfo.lastPrice.toFixed(2));
    const prevClose = Number((pInfo.previousClose || price).toFixed(2));
    const change = Number((pInfo.change ?? price - prevClose).toFixed(2));
    const percent = Number((pInfo.pChange ?? ((change / prevClose) * 100)).toFixed(2));

    return {
      symbol: `${cleanSymbol}.NS`,
      name: data?.info?.companyName || cleanSymbol,
      exchange: 'NSE',
      sector: data?.industryInfo?.sector || 'Indian Equity',
      category: 'NSE Stocks',
      price,
      prevClose,
      dayOpen: Number((pInfo.open || price).toFixed(2)),
      dayHigh: Number((pInfo.intraDayHighLow?.max || price).toFixed(2)),
      dayLow: Number((pInfo.intraDayHighLow?.min || price).toFixed(2)),
      volume: data?.preOpenMarket?.totalTradedVolume || 0,
      change,
      percent,
      feedProvider: 'NSE_INDIA_DIRECT_API',
    };
  } catch {
    return null; // Trigger automatic fallback to Yahoo Finance NSE/BSE feed
  }
}

// 3. Unified Live Quote Fetcher for BOTH NSE (.NS) & BSE (.BO)
export async function fetchLiveIndianQuote(symbol, meta = {}) {
  const isBSE = symbol.toUpperCase().endsWith('.BO');

  // Try Direct NSE India Official API first for .NS stocks
  if (!isBSE) {
    const directNSE = await fetchDirectNSEQuote(symbol);
    if (directNSE) {
      return {
        ...directNSE,
        sector: meta.sector || directNSE.sector,
      };
    }
  }

  // Official BSE (.BO) & Backup NSE (.NS) Real-Time Exchange Feed
  try {
    const q = await yahooFinance.quote(symbol);
    if (!q || !q.regularMarketPrice) return null;

    const exchange = isBSE ? 'BSE' : 'NSE';
    const price = Number(q.regularMarketPrice.toFixed(2));
    const prevClose = Number((q.regularMarketPreviousClose || price).toFixed(2));
    const change = Number((q.regularMarketChange ?? price - prevClose).toFixed(2));
    const percent = Number(
      (q.regularMarketChangePercent ?? ((change / prevClose) * 100)).toFixed(2)
    );

    return {
      symbol: q.symbol,
      name: q.longName || q.shortName || meta.name || symbol,
      exchange,
      sector: meta.sector || q.sector || 'Indian Equity',
      category: isBSE ? 'BSE Shares' : 'NSE Stocks',
      price,
      prevClose,
      dayOpen: Number((q.regularMarketOpen || price).toFixed(2)),
      dayHigh: Number((q.regularMarketDayHigh || price).toFixed(2)),
      dayLow: Number((q.regularMarketDayLow || price).toFixed(2)),
      volume: q.regularMarketVolume || 0,
      change,
      percent,
      feedProvider: isBSE ? 'BSE_LIVE_FEED' : 'NSE_LIVE_FEED',
    };
  } catch {
    return null;
  }
}