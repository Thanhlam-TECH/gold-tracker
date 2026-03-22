import { useState, useEffect, useCallback } from 'react';
import PriceCard from '../components/PriceCard';
import { fetchAllPrices } from '../services/api';
import { formatUSD, formatVND, formatNumber, formatDateTime } from '../lib/format';
import { getVNGoldManual, saveVNGoldManual } from '../lib/storage';

export default function Dashboard() {
  const [prices, setPrices] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [vnGold, setVnGold] = useState(getVNGoldManual());
  const [showVNInput, setShowVNInput] = useState(false);
  const [vnForm, setVnForm] = useState({
    btmcGoldBuy: '', btmcGoldSell: '',
    btmcSilverBuy: '', btmcSilverSell: '',
    sjcGoldBuy: '', sjcGoldSell: '',
    sjcSilverBuy: '', sjcSilverSell: '',
  });

  const loadPrices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAllPrices();
      setPrices(prev => {
        if (!prev) return data;
        // Giữ giá cũ nếu fetch mới trả null (rate limit)
        return {
          btc: data.btc || prev.btc,
          metals: data.metals || prev.metals,
          usdvnd: data.usdvnd || prev.usdvnd,
          oil: data.oil || prev.oil,
          vnindex: data.vnindex || prev.vnindex,
          lastUpdated: data.lastUpdated,
        };
      });
    } catch (e) {
      setError('Không thể tải giá. Kiểm tra kết nối mạng.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadPrices();
    const interval = setInterval(loadPrices, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [loadPrices]);

  function saveVNGold() {
    const data = {
      ...vnForm,
      updatedAt: new Date().toISOString(),
    };
    saveVNGoldManual(data);
    setVnGold(data);
    setShowVNInput(false);
  }

  return (
    <div className="px-3 pt-4">
      <div className="flex items-center justify-between mb-4 gap-2">
        <h1 className="text-2xl font-bold text-amber-800">📈 Bảng Giá</h1>
        <button
          onClick={loadPrices}
          disabled={loading}
          className="shrink-0 px-4 py-2 rounded-xl font-bold text-base border-2 border-amber-500 text-amber-700 bg-amber-50 active:scale-95 transition-all whitespace-nowrap"
        >
          {loading ? '⏳' : '🔄'} Làm mới
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border-2 border-red-200 rounded-xl p-3 mb-3 text-red-700 text-base">
          {error}
        </div>
      )}

      {/* Giá Vàng Thế Giới */}
      <h2 className="text-xl font-bold text-gray-700 mb-2 mt-4">🌍 Thế Giới</h2>

      <PriceCard
        icon="🥇"
        label="Vàng (XAU)"
        subtitle="USD/oz"
        priceFormatted={prices?.metals?.gold ? formatUSD(prices.metals.gold.price) : null}
        change24h={prices?.metals?.gold?.change24h}
      />

      <PriceCard
        icon="🥈"
        label="Bạc (XAG)"
        subtitle="USD/oz"
        priceFormatted={prices?.metals?.silver ? formatUSD(prices.metals.silver.price) : null}
        change24h={prices?.metals?.silver?.change24h}
      />

      <PriceCard
        icon="₿"
        label="Bitcoin"
        subtitle="USD"
        priceFormatted={prices?.btc ? formatUSD(prices.btc.price) : null}
        change24h={prices?.btc?.change24h}
      />

      {prices?.oil && (
        <PriceCard
          icon="🛢️"
          label="Dầu WTI"
          subtitle="USD/thùng"
          priceFormatted={formatUSD(prices.oil.price)}
          change24h={prices.oil.change24h}
        />
      )}

      {/* Tỷ giá */}
      {prices?.usdvnd && (
        <PriceCard
          icon="💱"
          label="USD/VND"
          priceFormatted={formatNumber(prices.usdvnd) + ' đ'}
        />
      )}

      {/* Giá Việt Nam */}
      <div className="flex items-center justify-between mt-6 mb-3 gap-2">
        <h2 className="text-xl font-bold text-gray-700">🇻🇳 Việt Nam</h2>
        <button
          onClick={() => {
            setVnForm({
              btmcGoldBuy: vnGold.btmcGoldBuy || '',
              btmcGoldSell: vnGold.btmcGoldSell || '',
              btmcSilverBuy: vnGold.btmcSilverBuy || '',
              btmcSilverSell: vnGold.btmcSilverSell || '',
              sjcGoldBuy: vnGold.sjcGoldBuy || '',
              sjcGoldSell: vnGold.sjcGoldSell || '',
              sjcSilverBuy: vnGold.sjcSilverBuy || '',
              sjcSilverSell: vnGold.sjcSilverSell || '',
            });
            setShowVNInput(!showVNInput);
          }}
          className="shrink-0 px-4 py-2 rounded-xl font-bold text-base border-2 border-amber-500 text-amber-700 bg-amber-50 active:scale-95 transition-all whitespace-nowrap"
        >
          ✏️ Nhập giá
        </button>
      </div>

      {vnGold.updatedAt && (
        <p className="text-xs text-gray-400 mb-2 -mt-1">Cập nhật: {formatDateTime(vnGold.updatedAt)}</p>
      )}

      {/* Hiển thị giá VN dạng bảng gọn */}
      {(() => {
        const hasAny = vnGold.btmcGoldBuy || vnGold.sjcGoldBuy || vnGold.btmcSilverBuy || vnGold.sjcSilverBuy;
        if (!hasAny && !showVNInput) return (
          <div className="card text-center text-gray-500">
            <p className="text-lg">Chưa có giá VN</p>
            <p className="text-base mt-1">Nhấn "Nhập giá" để cập nhật BTMC & SJC</p>
          </div>
        );
        if (!hasAny) return null;

        const Row = ({ label, buy, sell, accent }) => (
          <div className={`flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0`}>
            <span className="font-bold text-gray-700">{label}</span>
            <div className="flex gap-4 text-right">
              <div>
                <p className="text-xs text-gray-400">Mua</p>
                <p className={`text-lg font-bold ${accent}`}>{buy ? formatNumber(parseFloat(buy), 1) : '---'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Bán</p>
                <p className={`text-lg font-bold ${accent}`}>{sell ? formatNumber(parseFloat(sell), 1) : '---'}</p>
              </div>
            </div>
          </div>
        );

        return (
          <div className="card">
            <p className="text-xs text-gray-400 mb-1 text-right">triệu/lượng</p>
            {(vnGold.btmcGoldBuy || vnGold.btmcGoldSell) && <Row label="🔶 Vàng BTMC" buy={vnGold.btmcGoldBuy} sell={vnGold.btmcGoldSell} accent="text-amber-700" />}
            {(vnGold.sjcGoldBuy || vnGold.sjcGoldSell) && <Row label="🏅 Vàng SJC" buy={vnGold.sjcGoldBuy} sell={vnGold.sjcGoldSell} accent="text-amber-700" />}
            {(vnGold.btmcSilverBuy || vnGold.btmcSilverSell) && <Row label="🥈 Bạc BTMC" buy={vnGold.btmcSilverBuy} sell={vnGold.btmcSilverSell} accent="text-blue-700" />}
            {(vnGold.sjcSilverBuy || vnGold.sjcSilverSell) && <Row label="⬜ Bạc SJC" buy={vnGold.sjcSilverBuy} sell={vnGold.sjcSilverSell} accent="text-blue-700" />}
          </div>
        );
      })()}

      {/* Form nhập giá VN */}
      {showVNInput && (
        <div className="card bg-amber-50 border-2 border-amber-200">
          <div className="flex gap-2 mb-4">
            <a href="https://btmc.vn" target="_blank" rel="noopener noreferrer"
              className="flex-1 text-center py-2 rounded-xl border-2 border-amber-400 text-amber-700 font-bold text-sm active:scale-95 transition-all">
              🌐 btmc.vn
            </a>
            <a href="https://sjc.com.vn" target="_blank" rel="noopener noreferrer"
              className="flex-1 text-center py-2 rounded-xl border-2 border-amber-400 text-amber-700 font-bold text-sm active:scale-95 transition-all">
              🌐 sjc.com.vn
            </a>
          </div>

          <h3 className="font-bold text-base mb-2">🔶 Vàng BTMC <span className="text-gray-400 font-normal text-sm">(tr/lượng)</span></h3>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <input type="number" className="input-field" placeholder="Mua: 169.1"
              value={vnForm.btmcGoldBuy} onChange={e => setVnForm({ ...vnForm, btmcGoldBuy: e.target.value })} />
            <input type="number" className="input-field" placeholder="Bán: 172.1"
              value={vnForm.btmcGoldSell} onChange={e => setVnForm({ ...vnForm, btmcGoldSell: e.target.value })} />
          </div>

          <h3 className="font-bold text-base mb-2">🏅 Vàng SJC <span className="text-gray-400 font-normal text-sm">(tr/lượng)</span></h3>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <input type="number" className="input-field" placeholder="Mua: 168.0"
              value={vnForm.sjcGoldBuy} onChange={e => setVnForm({ ...vnForm, sjcGoldBuy: e.target.value })} />
            <input type="number" className="input-field" placeholder="Bán: 171.0"
              value={vnForm.sjcGoldSell} onChange={e => setVnForm({ ...vnForm, sjcGoldSell: e.target.value })} />
          </div>

          <h3 className="font-bold text-base mb-2">🥈 Bạc BTMC <span className="text-gray-400 font-normal text-sm">(tr/lượng)</span></h3>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <input type="number" className="input-field" placeholder="Mua: 1.2"
              value={vnForm.btmcSilverBuy} onChange={e => setVnForm({ ...vnForm, btmcSilverBuy: e.target.value })} />
            <input type="number" className="input-field" placeholder="Bán: 1.5"
              value={vnForm.btmcSilverSell} onChange={e => setVnForm({ ...vnForm, btmcSilverSell: e.target.value })} />
          </div>

          <h3 className="font-bold text-base mb-2">⬜ Bạc SJC <span className="text-gray-400 font-normal text-sm">(tr/lượng)</span></h3>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <input type="number" className="input-field" placeholder="Mua: 1.1"
              value={vnForm.sjcSilverBuy} onChange={e => setVnForm({ ...vnForm, sjcSilverBuy: e.target.value })} />
            <input type="number" className="input-field" placeholder="Bán: 1.4"
              value={vnForm.sjcSilverSell} onChange={e => setVnForm({ ...vnForm, sjcSilverSell: e.target.value })} />
          </div>

          <div className="flex gap-3 mt-2">
            <button onClick={saveVNGold} className="btn-primary flex-1">💾 Lưu</button>
            <button onClick={() => setShowVNInput(false)} className="btn-outline flex-1">Hủy</button>
          </div>
        </div>
      )}

      {prices?.lastUpdated && (
        <p className="text-center text-sm text-gray-400 mt-4 mb-6">
          Giá thế giới cập nhật: {formatDateTime(prices.lastUpdated)}
        </p>
      )}
    </div>
  );
}
