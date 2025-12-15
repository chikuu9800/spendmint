import { ReactNode } from 'react';

interface MetricCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  subtitle?: string;
  iconColor?: string;
}
export function MetricCard({
  icon,
  label,
  value,
  subtitle,
  iconColor = 'bg-blue-500',
}: MetricCardProps) {
  const formatValue = (val: string | number) => {
    let numValue: number;

    if (typeof val === 'string') {
      const cleanValue = val.replace(/[₹$,]/g, '');
      numValue = parseFloat(cleanValue);
    } else {
      numValue = val;
    }

    if (isNaN(numValue)) return val;

    if (numValue >= 1000) {
      return `₹${(numValue / 1000).toFixed(1)}K`;
    } else {
      return `${numValue.toLocaleString('en-IN')}`;
    }
  };

  const displayValue =
    typeof value === 'number' ||
    (typeof value === 'string' &&
      !isNaN(parseFloat(value.replace(/[₹$,]/g, ''))))
      ? formatValue(value)
      : value;

  return (
    <div className="rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow overflow-hidden">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="text-sm font-medium text-gray-600 mb-2">{label}</div>
          <div className="text-[24px] font-bold text-gray-900 mb-1">{displayValue}</div>
          {subtitle && <div className="text-xs text-gray-500">{subtitle}</div>}
        </div>
        <div className={`${iconColor} rounded-full p-3 text-white`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
