import { useState } from 'react';
import { exportAllData, importAllData, getPurchases, getDCASnapshots } from '../lib/storage';

export default function Settings() {
  const [importStatus, setImportStatus] = useState(null);

  const purchaseCount = getPurchases().length;
  const snapshotCount = getDCASnapshots().length;

  function handleExport() {
    const data = exportAllData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gold-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function handleImport(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = importAllData(ev.target.result);
      if (result.success) {
        setImportStatus({ type: 'success', message: 'Khôi phục thành công! Tải lại trang...' });
        setTimeout(() => window.location.reload(), 1500);
      } else {
        setImportStatus({ type: 'error', message: 'Lỗi: File không hợp lệ - ' + result.error });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function handleClearAll() {
    if (window.confirm('Bạn có chắc muốn XÓA TẤT CẢ dữ liệu? Hành động này không thể hoàn tác!')) {
      if (window.confirm('XÁC NHẬN LẦN 2: Xóa tất cả giao dịch và lịch sử?')) {
        localStorage.clear();
        window.location.reload();
      }
    }
  }

  return (
    <div className="px-3 pt-4">
      <h1 className="text-2xl font-bold text-amber-800 mb-4">⚙️ Cài Đặt</h1>

      {/* Thống kê */}
      <div className="card">
        <h2 className="text-lg font-bold text-gray-700 mb-3">📊 Dữ liệu của bạn</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-blue-50 rounded-xl p-3 text-center">
            <p className="text-3xl font-bold text-blue-700">{purchaseCount}</p>
            <p className="text-base text-gray-600">Giao dịch</p>
          </div>
          <div className="bg-purple-50 rounded-xl p-3 text-center">
            <p className="text-3xl font-bold text-purple-700">{snapshotCount}</p>
            <p className="text-base text-gray-600">Ảnh chụp TB giá</p>
          </div>
        </div>
      </div>

      {/* Sao lưu */}
      <div className="card mt-3">
        <h2 className="text-lg font-bold text-gray-700 mb-2">💾 Sao lưu & Khôi phục</h2>
        <p className="text-base text-gray-500 mb-4">
          Dữ liệu được lưu trong trình duyệt. Hãy sao lưu thường xuyên để không bị mất!
        </p>

        <button onClick={handleExport} className="btn-primary w-full mb-3">
          📤 Sao lưu ra file
        </button>

        <label className="btn-outline w-full cursor-pointer">
          📥 Khôi phục từ file
          <input
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
        </label>

        {importStatus && (
          <div className={`mt-3 p-3 rounded-xl text-base font-semibold ${
            importStatus.type === 'success'
              ? 'bg-green-50 text-green-700 border-2 border-green-200'
              : 'bg-red-50 text-red-700 border-2 border-red-200'
          }`}>
            {importStatus.message}
          </div>
        )}
      </div>

      {/* Hướng dẫn */}
      <div className="card mt-3 bg-blue-50 border-2 border-blue-200">
        <h2 className="text-lg font-bold text-blue-800 mb-2">📖 Hướng dẫn</h2>
        <ul className="space-y-2 text-base text-gray-700">
          <li>📊 <b>Bảng Giá</b>: Xem giá vàng, bạc, BTC thế giới. Cập nhật giá vàng VN bằng tay.</li>
          <li>🧮 <b>Trung Bình</b>: Nhập các lần mua để tính giá trung bình (DCA). Nhập giá hiện tại để xem lãi/lỗ.</li>
          <li>📋 <b>Lịch Sử</b>: Xem lại các ảnh chụp giá trung bình đã lưu.</li>
          <li>💾 <b>Sao lưu</b>: Nhớ sao lưu thường xuyên! Dữ liệu sẽ mất nếu xóa dữ liệu trình duyệt.</li>
        </ul>
      </div>

      {/* Xóa dữ liệu */}
      <div className="card mt-3 border-2 border-red-200">
        <h2 className="text-lg font-bold text-red-600 mb-2">⚠️ Vùng nguy hiểm</h2>
        <button onClick={handleClearAll} className="btn-danger w-full">
          🗑️ Xóa tất cả dữ liệu
        </button>
      </div>

      <p className="text-center text-sm text-gray-400 mt-6 mb-8">
        Gold Tracker v1.0 • Dữ liệu lưu trên thiết bị của bạn
      </p>
    </div>
  );
}
