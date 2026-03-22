import { useState } from 'react';
import { getPurchases, addPurchase, deletePurchase, saveDCASnapshot } from '../lib/storage';
import { formatVND, formatNumber, formatPercent, formatDate } from '../lib/format';
const ASSET_TYPES = [
  { id: 'gold_btmc', label: 'Vàng BTMC', unit: 'lượng', currency: 'VND', icon: '🔶' },
  { id: 'silver_btmc', label: 'Bạc BTMC', unit: 'lượng', currency: 'VND', icon: '🥈' },
];

function getAssetInfo(id) {
  return ASSET_TYPES.find(a => a.id === id) || ASSET_TYPES[0];
}

export default function DCA() {
  const [purchases, setPurchases] = useState(getPurchases());
  const [selectedAsset, setSelectedAsset] = useState('gold_btmc');
  const [showForm, setShowForm] = useState(false);
  const [currentPrice, setCurrentPrice] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    quantity: '',
    price: '',
    note: '',
  });

  const asset = getAssetInfo(selectedAsset);
  const filtered = purchases.filter(p => p.asset === selectedAsset);

  // Tính trung bình giá
  const totalQty = filtered.reduce((s, p) => s + parseFloat(p.quantity), 0);
  const totalCost = filtered.reduce((s, p) => s + parseFloat(p.quantity) * parseFloat(p.price), 0);
  const avgPrice = totalQty > 0 ? totalCost / totalQty : 0;

  // Lãi/lỗ theo giá nhập tay
  const curPrice = parseFloat(currentPrice) || 0;
  const pnl = curPrice > 0 && totalQty > 0 ? (curPrice - avgPrice) * totalQty : null;
  const pnlPercent = curPrice > 0 && avgPrice > 0 ? ((curPrice - avgPrice) / avgPrice) * 100 : null;

  // Giá trị tài sản hiện tại
  const currentValue = curPrice > 0 && totalQty > 0 ? curPrice * totalQty : null;

  const formatPrice = (v) => formatVND(v);

  function handleAssetChange(id) {
    setSelectedAsset(id);
    setCurrentPrice('');
    setShowForm(false);
    setConfirmDelete(null);
  }

  function handleAdd() {
    if (!form.quantity || !form.price) return;
    const updated = addPurchase({
      asset: selectedAsset,
      date: form.date,
      quantity: form.quantity,
      price: form.price,
      note: form.note,
    });
    setPurchases(updated);
    setForm({ date: new Date().toISOString().split('T')[0], quantity: '', price: '', note: '' });
    setShowForm(false);
  }

  function handleDelete(id) {
    const updated = deletePurchase(id);
    setPurchases(updated);
    setConfirmDelete(null);
  }

  function handleSaveSnapshot() {
    if (totalQty === 0) return;
    saveDCASnapshot({
      asset: selectedAsset,
      assetLabel: asset.label,
      avgPrice,
      totalQuantity: totalQty,
      totalInvested: totalCost,
      currentPrice: curPrice || null,
      currentValue: currentValue,
      pnl: pnl,
      pnlPercent: pnlPercent,
      currency: asset.currency,
      unit: asset.unit,
    });
    alert('Đã lưu ảnh chụp trung bình giá!');
  }

  // Tính lãi/lỗ cho từng giao dịch
  function getPurchasePnL(p) {
    if (curPrice <= 0) return null;
    const qty = parseFloat(p.quantity);
    const buyPrice = parseFloat(p.price);
    const profit = (curPrice - buyPrice) * qty;
    const percent = ((curPrice - buyPrice) / buyPrice) * 100;
    return { profit, percent };
  }

  return (
    <div className="px-3 pt-4">
      <h1 className="text-2xl font-bold text-amber-800 mb-4">🧮 Trung Bình Giá</h1>

      {/* Chọn loại tài sản */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        {ASSET_TYPES.map(a => (
          <button
            key={a.id}
            onClick={() => handleAssetChange(a.id)}
            className={`flex-shrink-0 px-4 py-2 rounded-xl text-base font-bold transition-all ${
              selectedAsset === a.id
                ? 'bg-amber-600 text-white'
                : 'bg-white text-gray-600 border-2 border-gray-200'
            }`}
          >
            {a.icon} {a.label}
          </button>
        ))}
      </div>

      {/* Kết quả trung bình giá */}
      <div className="card bg-gradient-to-br from-amber-50 to-amber-100 border-2 border-amber-300">
        <div className="text-center">
          <p className="text-base text-gray-600 font-semibold">Giá trung bình {asset.label}</p>
          <p className="text-4xl font-bold text-amber-800 mt-1">
            {totalQty > 0 ? formatPrice(avgPrice) : '---'}
          </p>
          <div className="flex justify-center gap-6 mt-3 text-base">
            <div>
              <span className="text-gray-500">Tổng SL: </span>
              <span className="font-bold">{formatNumber(totalQty, 4)} {asset.unit}</span>
            </div>
            <div>
              <span className="text-gray-500">Tổng vốn: </span>
              <span className="font-bold">{formatPrice(totalCost)}</span>
            </div>
          </div>
        </div>

        {/* Nhập giá hiện tại để tính lãi/lỗ */}
        <div className="mt-4 pt-3 border-t border-amber-300">
          <label className="label text-center">Giá hiện tại (VND/{asset.unit})</label>
          <input
            type="number"
            className="input-field text-center text-xl font-bold"
            placeholder="VD: 92000000"
            value={currentPrice}
            onChange={e => setCurrentPrice(e.target.value)}
          />
        </div>

        {/* Bảng lãi/lỗ tổng hợp */}
        {totalQty > 0 && curPrice > 0 && (
          <div className="mt-4 pt-3 border-t border-amber-300">
            <h3 className="text-base font-bold text-gray-700 text-center mb-3">📊 Lãi / Lỗ</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-xl p-3 text-center">
                <p className="text-sm text-gray-500">Giá trị hiện tại</p>
                <p className="text-xl font-bold text-gray-800">{formatPrice(currentValue)}</p>
              </div>
              <div className="bg-white rounded-xl p-3 text-center">
                <p className="text-sm text-gray-500">Tổng vốn bỏ ra</p>
                <p className="text-xl font-bold text-gray-800">{formatPrice(totalCost)}</p>
              </div>
            </div>
            <div className={`mt-3 rounded-xl p-4 text-center ${pnl >= 0 ? 'bg-green-50 border-2 border-green-200' : 'bg-red-50 border-2 border-red-200'}`}>
              <p className="text-sm text-gray-600 mb-1">
                {pnl >= 0 ? '📈 Đang LÃI' : '📉 Đang LỖ'}
              </p>
              <p className={`text-3xl font-bold ${pnl >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                {formatPrice(Math.abs(pnl))}
              </p>
              <p className={`text-xl font-bold mt-1 ${pnl >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                {formatPercent(pnlPercent)}
              </p>
            </div>
          </div>
        )}

        {/* Nút lưu snapshot */}
        {totalQty > 0 && (
          <button
            onClick={handleSaveSnapshot}
            className="btn-outline w-full mt-3 text-base"
          >
            📸 Lưu ảnh chụp trung bình giá
          </button>
        )}
      </div>

      {/* Nút thêm giao dịch */}
      <button
        onClick={() => setShowForm(!showForm)}
        className="btn-primary w-full mt-4"
      >
        {showForm ? '✕ Đóng' : '➕ Thêm giao dịch mua'}
      </button>

      {/* Form thêm giao dịch */}
      {showForm && (
        <div className="card mt-3 bg-blue-50 border-2 border-blue-200">
          <h3 className="font-bold text-lg mb-3">Thêm giao dịch {asset.label}</h3>
          <div className="space-y-3">
            <div>
              <label className="label">Ngày mua</label>
              <input
                type="date"
                className="input-field"
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Số lượng ({asset.unit})</label>
              <input
                type="number"
                className="input-field"
                placeholder="VD: 1"
                value={form.quantity}
                onChange={e => setForm({ ...form, quantity: e.target.value })}
                step="any"
              />
            </div>
            <div>
              <label className="label">Giá mua ({asset.currency}/{asset.unit})</label>
              <input
                type="number"
                className="input-field"
                placeholder="VD: 89500000"
                value={form.price}
                onChange={e => setForm({ ...form, price: e.target.value })}
                step="any"
              />
            </div>
            <div>
              <label className="label">Ghi chú (tuỳ chọn)</label>
              <input
                type="text"
                className="input-field"
                placeholder="VD: Mua tại BTMC Q1"
                value={form.note}
                onChange={e => setForm({ ...form, note: e.target.value })}
              />
            </div>
          </div>
          <button onClick={handleAdd} className="btn-primary w-full mt-4">
            ✅ Lưu giao dịch
          </button>
        </div>
      )}

      {/* Danh sách giao dịch */}
      {filtered.length > 0 && (
        <div className="mt-4">
          <h3 className="text-lg font-bold text-gray-700 mb-2">
            📝 Lịch sử mua ({filtered.length} giao dịch)
          </h3>
          {filtered.map(p => {
            const itemPnL = getPurchasePnL(p);
            return (
              <div key={p.id} className="card">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="font-bold text-lg">
                      {formatNumber(parseFloat(p.quantity), 4)} {asset.unit} × {formatPrice(parseFloat(p.price))}
                    </div>
                    <div className="text-base text-gray-500">
                      {formatDate(p.date)}
                      {p.note && ` • ${p.note}`}
                    </div>
                    <div className="text-base font-semibold text-amber-700">
                      Vốn: {formatPrice(parseFloat(p.quantity) * parseFloat(p.price))}
                    </div>
                  </div>
                  {confirmDelete === p.id ? (
                    <div className="flex gap-2 ml-2">
                      <button onClick={() => handleDelete(p.id)} className="text-red-500 font-bold text-base px-2 py-1">
                        Xóa
                      </button>
                      <button onClick={() => setConfirmDelete(null)} className="text-gray-500 text-base px-2 py-1">
                        Hủy
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDelete(p.id)}
                      className="text-gray-400 text-xl ml-2 p-2"
                    >
                      🗑️
                    </button>
                  )}
                </div>
                {/* Lãi/lỗ từng giao dịch */}
                {itemPnL && (
                  <div className={`mt-2 pt-2 border-t border-gray-100 flex justify-between items-center text-base font-semibold ${itemPnL.profit >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                    <span>{itemPnL.profit >= 0 ? '📈' : '📉'} {formatPrice(itemPnL.profit)}</span>
                    <span>{formatPercent(itemPnL.percent)}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
