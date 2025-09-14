import { ItemStatus } from '@/types';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: ItemStatus;
  className?: string;
}

const statusConfig = {
  registered: {
    label: 'Registered',
    className: 'bg-status-registered/10 text-status-registered border-status-registered/20',
  },
  received: {
    label: 'Received',
    className: 'bg-status-received/10 text-status-received border-status-received/20',
  },
  processing: {
    label: 'In Process',
    className: 'bg-status-processing/10 text-status-processing border-status-processing/20',
  },
  recycled: {
    label: 'Recycled',
    className: 'bg-status-recycled/10 text-status-recycled border-status-recycled/20',
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}