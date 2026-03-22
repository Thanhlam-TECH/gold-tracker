import { useState } from 'react';
import { getDCASnapshots, deleteDCASnapshot } from '../lib/storage';
import { formatVND, formatUSD, formatNumber, formatPercent, formatDateTime } from '../lib/format';

export default function History() {
  const [snapshots, setSnapshots] = useState(getDCASnapshots());
  const [confirmDelete, setConfirmDelete] = useState(null);

  function handleDelete(id) {
    const updated = deleteDCASnapshot(id);
    setSnapshots(updated);
    setConfirmDelete(null);
  }

  const formatPrice = (v, currency) => currency === 'VND' ? formatVND(v) : formatUSD(v);

  return (
    <div className="px-3 pt-4">
      <h1 className="text-2xl font-bold text-amber-800 mb-2">📋 Lịch Sử Trung Bình Giá</h1>
      <p className="text-base text-gray-500 mb-4">
        Các ảnh chụp giá trung bình bạn đã lưu
      </p>

      {snapshots.length === 0 ? (
        <div className="card text-center py-8">
          <p className="text-3xl mb-3">📭</p>
          <p className="text-lg text-gray-500">Chưa có lịch sử</p>
          <p className="text-base text-gray-400 mt-1">
            Vào tab "Trung Bình" → nhấn "Lưu ảnh chụp" để lưu
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {snapshots.map(s => (
            <div key={s.id} className="card border-l-4 border-amber-500">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <span className="text-lg font-bold text-gray-800">{s.assetLabel}</span>
                  <span className="text-sm text-gray-400 ml-2">{formatDateTime(s.date)}</span>
                </div>
                {confirmDelete === s.id ? (
                  <div className="flex gap-2">
                    <button onClick={() => handleDelete(s.id)} className="text-red-500 font-bold text-sm px-2 py-1">
                      Xóa
                    </button>
                    <button onClick={() => setConfirmDelete(null)} className="text-gray-500 text-sm px-2 py-1">
                      Hủy
                    </button>
                  </div>
                ) : (
                  <button onClick={() => setConfirmDelete(s.id)} className="text-gray-400 p-1">
                    🗑️
                  </button>
                )}
              </div>

              <div className="bg-amber-50 rounded-xl p-3">
                <div className="grid grid-cols-2 gap-y-2 gap-x-4">
                  <div>
                    <p className="text-sm text-gray-500">Giá TB</p>
                    <p className="text-xl font-bold text-amber-800">
                      {formatPrice(s.avgPrice, s.currency)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Tổng SL</p>
                    <p className="text-xl font-bold">
                      {formatNumber(s.totalQuantity, 4)} {s.unit}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Tổng vốn</p>
                    <p className="text-lg font-bold text-gray-700">
                      {formatPrice(s.totalInvested, s.currency)}
                    </p>
                  </div>
                  {s.currentPrice && (
                    <div>
                      <p className="text-sm text-gray-500">Giá lúc lưu</p>
                      <p className="text-lg font-bold text-gray-700">
                        {formatPrice(s.currentPrice, s.currency)}
                      </p>
                    </div>
                  )}
                </div>

                {s.pnl != null && s.pnl !== 0 && (
                  <div className={`mt-2 pt-2 border-t border-amber-200 text-center text-xl font-bold ${s.pnl >= 0 ? 'price-up' : 'price-down'}`}>
                    {s.pnl >= 0 ? '📈' : '📉'} {formatPrice(s.pnl, s.currency)} ({formatPercent(s.pnlPercent)})
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
