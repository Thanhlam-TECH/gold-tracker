const tabs = [
  { id: 'dashboard', label: 'Bảng Giá', icon: '📊' },
  { id: 'dca', label: 'Trung Bình', icon: '🧮' },
  { id: 'history', label: 'Lịch Sử', icon: '📋' },
  { id: 'settings', label: 'Cài Đặt', icon: '⚙️' },
];

export default function BottomNav({ active, onChange }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-amber-200 flex z-50 safe-area-bottom">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`flex-1 flex flex-col items-center py-2 pt-3 transition-colors min-h-[64px] ${
            active === tab.id
              ? 'text-amber-700 bg-amber-50'
              : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <span className="text-2xl leading-none">{tab.icon}</span>
          <span className={`text-sm mt-1 font-semibold ${active === tab.id ? 'text-amber-700' : ''}`}>
            {tab.label}
          </span>
        </button>
      ))}
    </nav>
  );
}
