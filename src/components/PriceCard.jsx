import { formatPercent } from '../lib/format';

export default function PriceCard({ icon, label, price, priceFormatted, change24h, subtitle, onClick }) {
  const changeColor = change24h > 0 ? 'price-up' : change24h < 0 ? 'price-down' : 'text-gray-500';

  return (
    <div
      className={`card ${onClick ? 'cursor-pointer active:bg-amber-50' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{icon}</span>
          <div>
            <div className="font-bold text-lg text-gray-800">{label}</div>
            {subtitle && <div className="text-sm text-gray-500">{subtitle}</div>}
          </div>
        </div>
        <div className="text-right">
          <div className="font-bold text-2xl text-gray-900">
            {priceFormatted || '---'}
          </div>
          {change24h != null && (
            <div className={`text-base font-semibold ${changeColor}`}>
              {formatPercent(change24h)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
