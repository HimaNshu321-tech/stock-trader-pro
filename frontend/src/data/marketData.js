// 1. 200 REAL NSE COMPANIES (Top Nifty 50, Next 50 & Midcap 100)
const NSE_COMPANIES = [
  ['RELIANCE', 'Reliance Industries Ltd', 1315.40],
  ['TCS', 'Tata Consultancy Services', 4120.80],
  ['HDFCBANK', 'HDFC Bank Ltd', 1745.00],
  ['ICICIBANK', 'ICICI Bank Ltd', 1295.60],
  ['BHARTIARTL', 'Bharti Airtel Ltd', 1640.25],
  ['INFY', 'Infosys Ltd', 1882.30],
  ['SBIN', 'State Bank of India', 842.10],
  ['LICI', 'Life Insurance Corp of India', 965.40],
  ['ITC', 'ITC Ltd', 485.90],
  ['HINDUNILVR', 'Hindustan Unilever Ltd', 2490.00],
  ['LT', 'Larsen & Toubro Ltd', 3640.50],
  ['BAJFINANCE', 'Bajaj Finance Ltd', 7120.00],
  ['HCLTECH', 'HCL Technologies Ltd', 1845.75],
  ['MARUTI', 'Maruti Suzuki India Ltd', 11450.00],
  ['SUNPHARMA', 'Sun Pharmaceutical Ind', 1810.20],
  ['ADANIENT', 'Adani Enterprises Ltd', 2480.60],
  ['KOTAKBANK', 'Kotak Mahindra Bank Ltd', 1795.40],
  ['TITAN', 'Titan Company Ltd', 3320.15],
  ['ONGC', 'Oil & Natural Gas Corp', 265.80],
  ['TATAMOTORS', 'Tata Motors Ltd', 795.60],
  ['AXISBANK', 'Axis Bank Ltd', 1165.30],
  ['NTPC', 'NTPC Ltd', 385.40],
  ['ADANIPORTS', 'Adani Ports & SEZ Ltd', 1245.90],
  ['ULTRACEMCO', 'UltraTech Cement Ltd', 11240.00],
  ['M&M', 'Mahindra & Mahindra Ltd', 2980.50],
  ['POWERGRID', 'Power Grid Corp of India', 328.70],
  ['BAJAJFINSV', 'Bajaj Finserv Ltd', 1680.40],
  ['WIPRO', 'Wipro Ltd', 568.90],
  ['COALINDIA', 'Coal India Ltd', 432.15],
  ['JSWSTEEL', 'JSW Steel Ltd', 965.80],
  ['TATASTEEL', 'Tata Steel Ltd', 148.60],
  ['ASIANPAINT', 'Asian Paints Ltd', 2540.30],
  ['DLF', 'DLF Ltd', 845.20],
  ['HAL', 'Hindustan Aeronautics Ltd', 4320.00],
  ['BEL', 'Bharat Electronics Ltd', 298.45],
  ['VBL', 'Varun Beverages Ltd', 612.80],
  ['SIEMENS', 'Siemens Ltd', 7240.00],
  ['TRENT', 'Trent Ltd', 6890.50],
  ['ZOMATO', 'Zomato Ltd', 268.40],
  ['JIOFIN', 'Jio Financial Services', 324.90],
  ['IRFC', 'Indian Railway Finance Corp', 152.30],
  ['INDIGO', 'InterGlobe Aviation Ltd', 4280.00],
  ['PIDILITIND', 'Pidilite Industries Ltd', 3120.40],
  ['GRASIM', 'Grasim Industries Ltd', 2645.00],
  ['SBILIFE', 'SBI Life Insurance Co', 1540.80],
  ['TECHM', 'Tech Mahindra Ltd', 1695.20],
  ['HINDALCO', 'Hindalco Industries Ltd', 654.30],
  ['ADANIPOWER', 'Adani Power Ltd', 542.60],
  ['TATAPOWER', 'Tata Power Company Ltd', 418.90],
  ['BAJAJ-AUTO', 'Bajaj Auto Ltd', 9450.00],
  ['EICHERMOT', 'Eicher Motors Ltd', 4890.00],
  ['DIVISLAB', 'Divis Laboratories Ltd', 5840.20],
  ['CIPLA', 'Cipla Ltd', 1510.60],
  ['DRREDDY', 'Dr Reddys Laboratories', 1245.80],
  ['APOLLOHOSP', 'Apollo Hospitals Enterprise', 6940.00],
  ['BPCL', 'Bharat Petroleum Corp', 304.50],
  ['IOC', 'Indian Oil Corporation', 142.80],
  ['GAIL', 'GAIL (India) Ltd', 204.60],
  ['BRITANNIA', 'Britannia Industries Ltd', 4980.00],
  ['NESTLEIND', 'Nestle India Ltd', 2290.40],
  ['GODREJCP', 'Godrej Consumer Products', 1185.00],
  ['DABUR', 'Dabur India Ltd', 528.40],
  ['MARICO', 'Marico Ltd', 634.90],
  ['COLPAL', 'Colgate-Palmolive India', 2890.00],
  ['HEROMOTOCO', 'Hero MotoCorp Ltd', 4760.50],
  ['TVSMOTOR', 'TVS Motor Company Ltd', 2480.00],
  ['ASHOKLEY', 'Ashok Leyland Ltd', 224.30],
  ['BHARATFORG', 'Bharat Forge Ltd', 1380.60],
  ['MOTHERSON', 'Samvardhana Motherson', 168.40],
  ['BOSCHLTD', 'Bosch Ltd', 34200.00],
  ['ABB', 'ABB India Ltd', 7450.00],
  ['CGPOWER', 'CG Power & Industrial', 715.80],
  ['HAVELLS', 'Havells India Ltd', 1680.20],
  ['POLYCAB', 'Polycab India Ltd', 6740.00],
  ['VOLTAS', 'Voltas Ltd', 1720.50],
  ['BLUESTARCO', 'Blue Star Ltd', 1890.00],
  ['DIXON', 'Dixon Technologies India', 14850.00],
  ['RVNL', 'Rail Vikas Nigam Ltd', 448.60],
  ['IRCTC', 'IRCTC Ltd', 824.50],
  ['MAZDOCK', 'Mazagon Dock Shipbuilders', 4280.00],
  ['COCHINSHIP', 'Cochin Shipyard Ltd', 1540.00],
  ['BHEL', 'Bharat Heavy Electricals', 242.80],
  ['SAIL', 'Steel Authority of India', 118.40],
  ['NMDC', 'NMDC Ltd', 228.90],
  ['VEDL', 'Vedanta Ltd', 456.30],
  ['HINDZINC', 'Hindustan Zinc Ltd', 498.70],
  ['JINDALSTEL', 'Jindal Steel & Power', 924.50],
  ['BANKBARODA', 'Bank of Baroda', 248.60],
  ['PNB', 'Punjab National Bank', 104.80],
  ['CANBK', 'Canara Bank', 102.40],
  ['UNIONBANK', 'Union Bank of India', 118.90],
  ['IDFCFIRSTB', 'IDFC First Bank Ltd', 64.50],
  ['INDUSINDBK', 'IndusInd Bank Ltd', 1024.00],
  ['FEDERALBNK', 'Federal Bank Ltd', 204.80],
  ['AUBANK', 'AU Small Finance Bank', 585.40],
  ['YESBANK', 'Yes Bank Ltd', 20.45],
  ['CHOLAFIN', 'Cholamandalam Investment', 1290.00],
  ['SHRIRAMFIN', 'Shriram Finance Ltd', 2980.40],
  ['MUTHOOTFIN', 'Muthoot Finance Ltd', 1940.60],
  ['PFC', 'Power Finance Corporation', 468.20],
  ['RECLTD', 'REC Ltd', 518.90],
  ['HDFCLIFE', 'HDFC Life Insurance Co', 648.50],
  ['ICICIPRULI', 'ICICI Prudential Life', 684.20],
  ['ICICIGI', 'ICICI Lombard General Ins', 1920.00],
  ['BAJAJHLDNG', 'Bajaj Holdings & Inv', 10450.00],
  ['PERSISTENT', 'Persistent Systems Ltd', 5680.00],
  ['COFORGE', 'Coforge Ltd', 8120.00],
  ['LTIM', 'LTIMindtree Ltd', 6040.00],
  ['MPHASIS', 'Mphasis Ltd', 2940.50],
  ['KPITTECH', 'KPIT Technologies Ltd', 1420.80],
  ['TATAELXSI', 'Tata Elxsi Ltd', 6780.00],
  ['OFSS', 'Oracle Financial Services', 11420.00],
  ['NAUKRI', 'Info Edge (India) Ltd', 7890.00],
  ['POLICYBZR', 'PB Fintech Ltd', 1740.60],
  ['PAYTM', 'One 97 Communications', 845.20],
  ['NYKAA', 'FSN E-Commerce Ventures', 174.80],
  ['DELHIVERY', 'Delhivery Ltd', 368.40],
  ['DMART', 'Avenue Supermarts Ltd', 3780.00],
  ['INDHOTEL', 'Indian Hotels Company', 745.60],
  ['JUBLFOOD', 'Jubilant FoodWorks Ltd', 642.30],
  ['DEVYANI', 'Devyani International', 178.90],
  ['PAGEIND', 'Page Industries Ltd', 44800.00],
  ['ABFRL', 'Aditya Birla Fashion', 298.40],
  ['KALYANKJIL', 'Kalyan Jewellers India', 684.50],
  ['TITAGARH', 'Titagarh Rail Systems', 1180.00],
  ['SUZLON', 'Suzlon Energy Ltd', 64.80],
  ['NHPC', 'NHPC Ltd', 84.20],
  ['SJVN', 'SJVN Ltd', 112.60],
  ['JSWENERGY', 'JSW Energy Ltd', 648.90],
  ['TORNTPOWER', 'Torrent Power Ltd', 1580.00],
  ['CESC', 'CESC Ltd', 184.50],
  ['IGL', 'Indraprastha Gas Ltd', 412.80],
  ['MGL', 'Mahanagar Gas Ltd', 1340.00],
  ['PETRONET', 'Petronet LNG Ltd', 334.60],
  ['ATGL', 'Adani Total Gas Ltd', 685.40],
  ['AWL', 'Adani Wilmar Ltd', 318.90],
  ['PATANJALI', 'Patanjali Foods Ltd', 1780.00],
  ['SRF', 'SRF Ltd', 2280.40],
  ['PIIND', 'PI Industries Ltd', 4120.00],
  ['UPL', 'UPL Ltd', 548.60],
  ['DEEPAKNTR', 'Deepak Nitrite Ltd', 2680.00],
  ['TATACHEM', 'Tata Chemicals Ltd', 1065.00],
  ['COROMANDEL', 'Coromandel International', 1740.80],
  ['CHAMBLFERT', 'Chambal Fertilisers', 498.20],
  ['AARTIIND', 'Aarti Industries Ltd', 468.50],
  ['NAVINFLUOR', 'Navin Fluorine Intl', 3420.00],
  ['ALKYLAMINE', 'Alkyl Amines Chemicals', 1980.00],
  ['LUPIN', 'Lupin Ltd', 2080.40],
  ['AUROPHARMA', 'Aurobindo Pharma Ltd', 1290.60],
  ['TORNTPHARM', 'Torrent Pharmaceuticals', 3280.00],
  ['ALKEM', 'Alkem Laboratories Ltd', 5640.00],
  ['BIOCON', 'Biocon Ltd', 348.90],
  ['GLENMARK', 'Glenmark Pharmaceuticals', 1540.20],
  ['LAURUSLABS', 'Laurus Labs Ltd', 512.80],
  ['IPCALAB', 'Ipca Laboratories Ltd', 1560.00],
  ['MAXHEALTH', 'Max Healthcare Institute', 1040.50],
  ['FORTIS', 'Fortis Healthcare Ltd', 648.90],
  ['MEDANTA', 'Global Health Ltd', 1085.00],
  ['LALPATHLAB', 'Dr Lal PathLabs Ltd', 3040.00],
  ['METROPOLIS', 'Metropolis Healthcare', 2120.40],
  ['SYNGENE', 'Syngene International', 865.30],
  ['AMBUJACEM', 'Ambuja Cements Ltd', 548.90],
  ['ACC', 'ACC Ltd', 2180.00],
  ['SHREECEM', 'Shree Cement Ltd', 25800.00],
  ['DALBHARAT', 'Dalmia Bharat Ltd', 1840.50],
  ['JKCEMENT', 'JK Cement Ltd', 4320.00],
  ['RAMCOCEM', 'The Ramco Cements Ltd', 945.60],
  ['OBEROIRLTY', 'Oberoi Realty Ltd', 1980.40],
  ['GODREJPROP', 'Godrej Properties Ltd', 2740.00],
  ['PRESTIGE', 'Prestige Estates Projects', 1640.80],
  ['LODHA', 'Macrotech Developers Ltd', 1280.50],
  ['PHOENIXLTD', 'The Phoenix Mills Ltd', 1620.00],
  ['BRIGADE', 'Brigade Enterprises Ltd', 1190.40],
  ['SOBHA', 'Sobha Ltd', 1640.00],
  ['MRF', 'MRF Ltd', 124500.00],
  ['APOLLOTYRE', 'Apollo Tyres Ltd', 498.60],
  ['BALKRISIND', 'Balkrishna Industries', 2780.00],
  ['CEATLTD', 'CEAT Ltd', 3040.50],
  ['EXIDEIND', 'Exide Industries Ltd', 448.90],
  ['ARE&M', 'Amara Raja Energy', 1280.40],
  ['ESCORTS', 'Escorts Kubota Ltd', 3540.00],
  ['SONACOMS', 'Sona BLW Precision', 648.20],
  ['ENDURANCE', 'Endurance Technologies', 2380.00],
  ['CUMMINSIND', 'Cummins India Ltd', 3420.50],
  ['THERMAX', 'Thermax Ltd', 4680.00],
  ['KEI', 'KEI Industries Ltd', 4120.80],
  ['ASTRAL', 'Astral Ltd', 1780.40],
  ['SUPREMEIND', 'Supreme Industries Ltd', 4640.00],
  ['CROMPTON', 'Crompton Greaves Consumer', 398.60],
  ['WHIRLPOOL', 'Whirlpool of India Ltd', 1890.00],
  ['BATAINDIA', 'Bata India Ltd', 1365.40],
  ['RELAXO', 'Relaxo Footwears Ltd', 684.20],
  ['PVRINOX', 'PVR INOX Ltd', 1480.50],
  ['SUNTV', 'Sun TV Network Ltd', 745.80],
  ['ZEEL', 'Zee Entertainment Ent', 128.40],
  ['CONCOR', 'Container Corp of India', 812.60],
  ['GMRINFRA', 'GMR Airports Infra', 82.40],
  ['IRB', 'IRB Infrastructure Dev', 54.80],
  ['NBCC', 'NBCC (India) Ltd', 96.40],
  ['HUDCO', 'HUDCO Ltd', 228.50],
];

// Generate 200 Stocks with Technical Indicators
export const STOCKS_LIST = NSE_COMPANIES.map(([ticker, name, price], idx) => {
  const pct = Number((((idx * 17) % 70 - 30) / 10).toFixed(2));
  const change = Number(((price * pct) / 100).toFixed(2));
  const rsi = Number((24 + ((idx * 13) % 56)).toFixed(1));
  const sma20 = Number((price * (pct >= 0 ? 0.985 : 1.015)).toFixed(2));
  const sma50 = Number((price * (pct >= 0 ? 0.96 : 1.03)).toFixed(2));

  let signal = 'Bullish (Above 20-SMA)';
  if (rsi > 70) signal = 'Overbought (Potential Sell)';
  else if (rsi < 30) signal = 'Oversold (Potential Buy)';
  else if (price < sma20) signal = 'Bearish (Below 20-SMA)';

  return {
    symbol: `${ticker}.NS`,
    name,
    category: 'Stocks',
    price,
    change,
    percent: pct,
    rsi,
    sma20,
    sma50,
    lotSize: 1,
    signal,
  };
});

// 2. F&O (FUTURES & OPTIONS CONTRACTS)
export const FNO_LIST = [
  { symbol: 'NIFTY 24700 CE', name: 'Nifty 50 Weekly Call • Lot: 25', category: 'F&O', price: 184.50, change: 32.40, percent: 21.30, rsi: 64.2, sma20: 155.00, sma50: 140.00, lotSize: 25, signal: 'Bullish Momentum (High OI)' },
  { symbol: 'NIFTY 24600 PE', name: 'Nifty 50 Weekly Put • Lot: 25', category: 'F&O', price: 112.80, change: -28.60, percent: -20.22, rsi: 36.5, sma20: 142.00, sma50: 158.00, lotSize: 25, signal: 'Bearish (Put Unwinding)' },
  { symbol: 'BANKNIFTY 52400 CE', name: 'Bank Nifty Call • Lot: 15', category: 'F&O', price: 340.00, change: 54.20, percent: 18.96, rsi: 67.8, sma20: 295.00, sma50: 270.00, lotSize: 15, signal: 'Bullish Breakout' },
  { symbol: 'BANKNIFTY 52200 PE', name: 'Bank Nifty Put • Lot: 15', category: 'F&O', price: 245.50, change: -41.00, percent: -14.31, rsi: 39.1, sma20: 280.00, sma50: 310.00, lotSize: 15, signal: 'Bearish (Below 20-SMA)' },
  { symbol: 'FINNIFTY 23800 CE', name: 'Fin Nifty Call • Lot: 25', category: 'F&O', price: 148.20, change: 19.50, percent: 15.15, rsi: 61.0, sma20: 132.00, sma50: 120.00, lotSize: 25, signal: 'Bullish (Above 20-SMA)' },
  { symbol: 'RELIANCE DEC FUT', name: 'Reliance Futures • Lot: 250', category: 'F&O', price: 1322.00, change: 19.40, percent: 1.49, rsi: 59.0, sma20: 1304.00, sma50: 1282.00, lotSize: 250, signal: 'Long Buildup' },
  { symbol: 'TCS DEC FUT', name: 'TCS Futures • Lot: 175', category: 'F&O', price: 4135.50, change: -22.00, percent: -0.53, rsi: 44.8, sma20: 4168.00, sma50: 4105.00, lotSize: 175, signal: 'Short Buildup' },
  { symbol: 'HDFCBANK 1760 CE', name: 'HDFC Bank Call • Lot: 550', category: 'F&O', price: 28.40, change: 6.80, percent: 31.48, rsi: 73.4, sma20: 21.50, sma50: 18.90, lotSize: 550, signal: 'Overbought (Potential Sell)' },
  { symbol: 'TATAMOTORS 800 PE', name: 'Tata Motors Put • Lot: 550', category: 'F&O', price: 24.90, change: 5.40, percent: 27.69, rsi: 68.2, sma20: 19.20, sma50: 17.50, lotSize: 550, signal: 'Bullish Put Buying' },
  { symbol: 'SBIN 850 CE', name: 'SBI Call Option • Lot: 750', category: 'F&O', price: 16.75, change: 3.10, percent: 22.71, rsi: 62.5, sma20: 14.00, sma50: 12.80, lotSize: 750, signal: 'Bullish (Above 20-SMA)' },
  { symbol: 'INFY DEC FUT', name: 'Infosys Futures • Lot: 400', category: 'F&O', price: 1891.00, change: 14.20, percent: 0.76, rsi: 55.4, sma20: 1872.00, sma50: 1830.00, lotSize: 400, signal: 'Long Buildup' },
  { symbol: 'HAL 4400 CE', name: 'HAL Call Option • Lot: 150', category: 'F&O', price: 94.50, change: 18.20, percent: 23.85, rsi: 69.1, sma20: 78.00, sma50: 69.50, lotSize: 150, signal: 'Bullish Breakout' },
];

// 3. MUTUAL FUNDS
export const MUTUAL_FUNDS_LIST = [
  { symbol: 'PARAG-FLEXI', name: 'Parag Parikh Flexi Cap Direct Growth', category: 'Mutual Funds', price: 86.45, change: 0.72, percent: 0.84, rsi: 62.4, sma20: 84.90, sma50: 82.10, lotSize: 1, signal: 'Strong Buy (22.4% 3Y CAGR)' },
  { symbol: 'QUANT-SMALL', name: 'Quant Small Cap Fund Direct Growth', category: 'Mutual Funds', price: 278.90, change: -2.15, percent: -0.76, rsi: 46.8, sma20: 282.40, sma50: 274.00, lotSize: 1, signal: 'Accumulate (28.1% 3Y CAGR)' },
  { symbol: 'NIPPON-SMALL', name: 'Nippon India Small Cap Direct Growth', category: 'Mutual Funds', price: 184.20, change: 1.45, percent: 0.79, rsi: 60.1, sma20: 181.00, sma50: 175.60, lotSize: 1, signal: 'Bullish (26.8% 3Y CAGR)' },
  { symbol: 'HDFC-MIDCAP', name: 'HDFC Mid-Cap Opportunities Direct', category: 'Mutual Funds', price: 196.75, change: 1.88, percent: 0.96, rsi: 64.5, sma20: 192.50, sma50: 186.20, lotSize: 1, signal: 'Bullish (24.5% 3Y CAGR)' },
  { symbol: 'SBI-BLUECHIP', name: 'SBI Bluechip Fund Direct Growth', category: 'Mutual Funds', price: 94.30, change: 0.54, percent: 0.58, rsi: 57.2, sma20: 93.10, sma50: 91.40, lotSize: 1, signal: 'Bullish (16.2% 3Y CAGR)' },
  { symbol: 'MIRAE-LARGECAP', name: 'Mirae Asset Large Cap Direct Growth', category: 'Mutual Funds', price: 118.60, change: 0.65, percent: 0.55, rsi: 55.8, sma20: 117.20, sma50: 114.90, lotSize: 1, signal: 'Bullish (15.8% 3Y CAGR)' },
  { symbol: 'UTI-NIFTY50', name: 'UTI Nifty 50 Index Fund Direct Growth', category: 'Mutual Funds', price: 168.40, change: 1.38, percent: 0.83, rsi: 59.0, sma20: 166.00, sma50: 162.50, lotSize: 1, signal: 'Bullish (Low Expense 0.18%)' },
  { symbol: 'AXIS-ELSS', name: 'Axis ELSS Tax Saver Direct Growth', category: 'Mutual Funds', price: 104.80, change: -0.42, percent: -0.40, rsi: 45.2, sma20: 105.60, sma50: 103.90, lotSize: 1, signal: 'Neutral (Tax Saver 80C)' },
  { symbol: 'ICICI-TECH', name: 'ICICI Pru Technology Direct Growth', category: 'Mutual Funds', price: 214.50, change: 2.10, percent: 0.99, rsi: 63.8, sma20: 209.80, sma50: 201.40, lotSize: 1, signal: 'Bullish Sectoral' },
  { symbol: 'MOTILAL-MID', name: 'Motilal Oswal Midcap Direct Growth', category: 'Mutual Funds', price: 112.90, change: 1.65, percent: 1.48, rsi: 68.4, sma20: 109.40, sma50: 104.20, lotSize: 1, signal: 'Strong Momentum (29.2% CAGR)' },
  { symbol: 'TATA-DIGITAL', name: 'Tata Digital India Fund Direct Growth', category: 'Mutual Funds', price: 54.20, change: 0.48, percent: 0.89, rsi: 61.5, sma20: 53.10, sma50: 51.40, lotSize: 1, signal: 'Bullish (Above 20-SMA)' },
  { symbol: 'KOTAK-EMERGING', name: 'Kotak Emerging Equity Direct Growth', category: 'Mutual Funds', price: 136.80, change: 0.95, percent: 0.70, rsi: 58.9, sma20: 134.90, sma50: 131.00, lotSize: 1, signal: 'Bullish (21.9% 3Y CAGR)' },
  { symbol: 'DSP-TAX-SAVER', name: 'DSP ELSS Tax Saver Direct Growth', category: 'Mutual Funds', price: 142.30, change: 1.12, percent: 0.79, rsi: 60.4, sma20: 140.10, sma50: 136.80, lotSize: 1, signal: 'Bullish (Above 20-SMA)' },
  { symbol: 'CANARA-BLUECHIP', name: 'Canara Robeco Bluechip Equity Direct', category: 'Mutual Funds', price: 66.90, change: 0.41, percent: 0.62, rsi: 56.7, sma20: 66.00, sma50: 64.50, lotSize: 1, signal: 'Bullish (16.5% 3Y CAGR)' },
  { symbol: 'BANDHAN-SMALL', name: 'Bandhan Small Cap Fund Direct Growth', category: 'Mutual Funds', price: 48.75, change: 0.62, percent: 1.29, rsi: 66.2, sma20: 47.40, sma50: 45.10, lotSize: 1, signal: 'Bullish Breakout' },
  { symbol: 'EDELWEISS-MID', name: 'Edelweiss Mid Cap Direct Growth', category: 'Mutual Funds', price: 102.40, change: 0.88, percent: 0.87, rsi: 61.8, sma20: 100.50, sma50: 97.20, lotSize: 1, signal: 'Bullish (24.1% 3Y CAGR)' },
];

// 4. COMMODITIES (MCX)
export const COMMODITIES_LIST = [
  { symbol: 'GOLD-MCX', name: 'Gold 24K (10 Grams) • MCX', category: 'Commodity', price: 76850.00, change: 420.00, percent: 0.55, rsi: 63.5, sma20: 76100.00, sma50: 74900.00, lotSize: 1, signal: 'Bullish Safe-Haven' },
  { symbol: 'SILVER-MCX', name: 'Silver (1 Kg) • MCX', category: 'Commodity', price: 91450.00, change: 1120.00, percent: 1.24, rsi: 66.8, sma20: 89800.00, sma50: 87500.00, lotSize: 1, signal: 'Bullish Breakout' },
  { symbol: 'CRUDEOIL-MCX', name: 'Crude Oil WTI (100 BBL) • MCX', category: 'Commodity', price: 5890.00, change: -95.00, percent: -1.59, rsi: 38.4, sma20: 6040.00, sma50: 6180.00, lotSize: 1, signal: 'Bearish (Below 20-SMA)' },
  { symbol: 'NATURALGAS-MCX', name: 'Natural Gas (1250 MMBtu) • MCX', category: 'Commodity', price: 248.60, change: 11.40, percent: 4.81, rsi: 74.2, sma20: 226.00, sma50: 212.50, lotSize: 1, signal: 'Overbought (Potential Sell)' },
  { symbol: 'COPPER-MCX', name: 'Copper Cathode (1 MT) • MCX', category: 'Commodity', price: 814.50, change: 6.80, percent: 0.84, rsi: 56.9, sma20: 806.00, sma50: 798.00, lotSize: 1, signal: 'Bullish (Above 20-SMA)' },
  { symbol: 'ZINC-MCX', name: 'Zinc Primary (1 MT) • MCX', category: 'Commodity', price: 282.40, change: -3.10, percent: -1.09, rsi: 43.2, sma20: 286.50, sma50: 284.00, lotSize: 1, signal: 'Bearish (Below 20-SMA)' },
  { symbol: 'ALUMINIUM-MCX', name: 'Aluminium Ingot (1 MT) • MCX', category: 'Commodity', price: 242.80, change: 2.15, percent: 0.89, rsi: 58.1, sma20: 239.50, sma50: 235.00, lotSize: 1, signal: 'Bullish (Above 20-SMA)' },
  { symbol: 'LEAD-MCX', name: 'Lead Refined (1 MT) • MCX', category: 'Commodity', price: 181.20, change: -0.90, percent: -0.49, rsi: 47.5, sma20: 182.40, sma50: 181.90, lotSize: 1, signal: 'Bearish (Below 20-SMA)' },
  { symbol: 'GOLDM-MCX', name: 'Gold Mini (100 Grams) • MCX', category: 'Commodity', price: 76820.00, change: 410.00, percent: 0.54, rsi: 63.1, sma20: 76080.00, sma50: 74880.00, lotSize: 1, signal: 'Bullish (Above 20-SMA)' },
  { symbol: 'SILVERM-MCX', name: 'Silver Mini (5 Kg) • MCX', category: 'Commodity', price: 91410.00, change: 1090.00, percent: 1.21, rsi: 66.2, sma20: 89750.00, sma50: 87450.00, lotSize: 1, signal: 'Bullish (Above 20-SMA)' },
  { symbol: 'COTTON-MCX', name: 'Cotton Candy (48 Candy) • MCX', category: 'Commodity', price: 56400.00, change: -320.00, percent: -0.56, rsi: 29.1, sma20: 57200.00, sma50: 58100.00, lotSize: 1, signal: 'Oversold (Potential Buy)' },
  { symbol: 'MENTHAOIL-MCX', name: 'Mentha Oil (360 Kg) • MCX', category: 'Commodity', price: 924.50, change: 8.40, percent: 0.92, rsi: 55.4, sma20: 915.00, sma50: 908.00, lotSize: 1, signal: 'Bullish (Above 20-SMA)' },
];

// Add Day Open, Day High & Day Low to every instrument
function enrichWithDayStats(list) {
  return list.map((item) => {
    const prevClose = Number((item.price - item.change).toFixed(2));
    const dayOpen = Number((prevClose + item.change * 0.3).toFixed(2));
    const dayHigh = Number((Math.max(item.price, dayOpen) * 1.008).toFixed(2));
    const dayLow = Number((Math.min(item.price, dayOpen) * 0.992).toFixed(2));

    return {
      ...item,
      prevClose,
      dayOpen,
      dayHigh,
      dayLow,
    };
  });
}

export const ALL_ASSETS = {
  Stocks: enrichWithDayStats(STOCKS_LIST),
  'F&O': enrichWithDayStats(FNO_LIST),
  'Mutual Funds': enrichWithDayStats(MUTUAL_FUNDS_LIST),
  Commodity: enrichWithDayStats(COMMODITIES_LIST),
};

// Candlestick chart data generator
export function generateChartData(basePrice) {
  const data = [];
  let current = basePrice * 0.92;
  const today = new Date();

  for (let i = 45; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];

    const open = Number(current.toFixed(2));
    const volatility = basePrice * 0.018;
    const close = Number((open + (Math.random() - 0.46) * volatility).toFixed(2));
    const high = Number((Math.max(open, close) + Math.random() * (volatility * 0.6)).toFixed(2));
    const low = Number((Math.min(open, close) - Math.random() * (volatility * 0.6)).toFixed(2));

    data.push({
      time: dateStr,
      open,
      high,
      low,
      close,
      sma20: Number((((open + close) / 2) * 0.99).toFixed(2)),
    });

    current = close;
  }
  return data;
}