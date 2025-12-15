interface BadgeProps {
  children: React.ReactNode;
  variant: 'pending' | 'approved' | 'rejected' | 'funded' | 'draft' | 'active' | 'inactive' | 'expense' | 'prebook' | 'high' | 'medium' | 'low';
}

export function Badge({ children, variant }: BadgeProps) {
  const styles = {
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    approved: 'bg-green-100 text-green-800 border-green-200',
    rejected: 'bg-red-100 text-red-800 border-red-200',
    funded: 'bg-blue-100 text-blue-800 border-blue-200',
    draft: 'bg-gray-100 text-gray-800 border-gray-200',
    active: 'bg-green-100 text-green-800 border-green-200',
    inactive: 'bg-red-100 text-red-800 border-red-200',
    expense: 'bg-blue-100 text-blue-800 border-blue-200',
    prebook: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    high: 'bg-red-100 text-red-800 border-red-200',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    low: 'bg-gray-100 text-gray-800 border-gray-200',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[variant]}`}>
      {children}
    </span>
  );
}
