import { StatusUpdate } from '@/types';
import { StatusBadge } from './StatusBadge';
import { Clock } from 'lucide-react';

interface TimelineProps {
  statusHistory: StatusUpdate[];
}

export function Timeline({ statusHistory }: TimelineProps) {
  return (
    <div className="relative">
      {statusHistory.map((update, index) => (
        <div key={index} className="flex gap-4 pb-8 last:pb-0">
          <div className="relative flex flex-col items-center">
            <div className="h-8 w-8 rounded-full bg-gradient-primary flex items-center justify-center">
              <Clock className="h-4 w-4 text-primary-foreground" />
            </div>
            {index < statusHistory.length - 1 && (
              <div className="absolute top-8 h-full w-0.5 bg-border" />
            )}
          </div>
          <div className="flex-1 pt-1">
            <div className="flex items-center gap-2 mb-1">
              <StatusBadge status={update.status} />
              <span className="text-xs text-muted-foreground">
                {new Date(update.timestamp).toLocaleString()}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Updated by: {update.updatedBy}
            </p>
            {update.notes && (
              <p className="text-sm mt-1">{update.notes}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}