// Free APIs - không cần API key

const CACHE_DURATION = 5 * 60 * 1000; // 5 phút
const cache = {};

function getCached(key) {
  const entry = cache[key];
  if (entry && Date.now() - entry.time < CACHE_DURATION) return entry.data;
  return null;
}

function setCache(key, data) {
  cache[key] = { data, time: Date.now() };
}

// BTC từ CoinGecko (free, CORS OK)
export async function fetchBTC() {
  const cached = getCached('btc');
  if (cached) return cached;

  try {
    const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true');
    if (!res.ok) throw new Error('Fail');
    const data = await res.json();
    const result = {
      price: data.bitcoin.usd,
      change24h: data.bitcoin.usd_24h_change,
    };
    setCache('btc', result);
    return result;
  } catch {
    return null;
  }
}

// Vàng/Bạc - thử nhiều nguồn miễn phí
export async function fetchGoldSilver() {
  const cached = getCached('metals');
  if (cached) return cached;

  // Nguồn 1: fawazahmed0 currency API trên CDN (free, CORS OK)
  try {
    const [goldRes, silverRes] = await Promise.all([
      fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/xau.min.json'),
      fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/xag.min.json'),
    ]);
    if (goldRes.ok && silverRes.ok) {
      const goldData = await goldRes.json();
      const silverData = await silverRes.json();
      const result = {
        gold: { price: goldData.xau?.usd, change24h: null },
        silver: { price: silverData.xag?.usd, change24h: null },
      };
      if (result.gold.price && result.silver.price) {
        setCache('metals', result);
        return result;
      }
    }
  } catch { /* try next source */ }

  // Nguồn 2: GoldPrice.org
  try {
    const res = await fetch('https://data-asg.goldprice.org/dbXRates/USD');
    if (!res.ok) throw new Error('Fail');
    const data = await res.json();
    const result = {
      gold: { price: data.items[0].xauPrice, change24h: data.items[0].chgXau },
      silver: { price: data.items[0].xagPrice, change24h: data.items[0].chgXag },
    };
    setCache('metals', result);
    return result;
  } catch {
    return null;
  }
}

// Tỷ giá USD/VND
export async function fetchUSDVND() {
  const cached = getCached('usdvnd');
  if (cached) return cached;

  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD');
    if (!res.ok) throw new Error('Fail');
    const data = await res.json();
    const rate = data.rates.VND;
    setCache('usdvnd', rate);
    return rate;
  } catch {
    return 25450; // fallback rate
  }
}

// Giá dầu WTI - thử từ nhiều nguồn
export async function fetchOil() {
  const cached = getCached('oil');
  if (cached) return cached;

  try {
    // Dùng CoinGecko-like proxy hoặc API miễn phí
    const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=crude-oil&vs_currencies=usd');
    if (res.ok) {
      const data = await res.json();
      if (data['crude-oil']) {
        const result = { price: data['crude-oil'].usd, change24h: null };
        setCache('oil', result);
        return result;
      }
    }
  } catch { /* fallback below */ }

  return null;
}

// VN-Index - thử lấy từ nguồn miễn phí
export async function fetchVNIndex() {
  const cached = getCached('vnindex');
  if (cached) return cached;

  // VN-Index khó lấy miễn phí qua API, trả null nếu không có
  return null;
}

// Lấy tất cả giá một lần
export async function fetchAllPrices() {
  const results = await Promise.allSettled([
    fetchBTC(),
    fetchGoldSilver(),
    fetchUSDVND(),
    fetchOil(),
    fetchVNIndex(),
  ]);

  return {
    btc: results[0].status === 'fulfilled' ? results[0].value : null,
    metals: results[1].status === 'fulfilled' ? results[1].value : null,
    usdvnd: results[2].status === 'fulfilled' ? results[2].value : null,
    oil: results[3].status === 'fulfilled' ? results[3].value : null,
    vnindex: results[4].status === 'fulfilled' ? results[4].value : null,
    lastUpdated: new Date().toISOString(),
  };
}
