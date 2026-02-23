// components/shared/Skeleton.tsx
import { Skeleton } from '@/components/ui/skeleton';

export const ChatSkeleton = () => (
  <div className="space-y-4 p-4 border rounded-lg bg-card shadow-sm">
    <div className="flex items-center space-x-3">
      <Skeleton className="h-10 w-10 rounded-full" />
      <div className="space-y-2 flex-1">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
    <div className="flex items-center space-x-3 justify-end">
      <div className="space-y-2 flex-1 flex flex-col items-end">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      <Skeleton className="h-10 w-10 rounded-full" />
    </div>
    <div className="flex items-center space-x-3">
      <Skeleton className="h-10 w-10 rounded-full" />
      <div className="space-y-2 flex-1">
        <Skeleton className="h-4 w-5/6" />
      </div>
    </div>
  </div>
);

export const BillingSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    {[1, 2, 3].map((i) => (
      <Skeleton key={i} className="h-64 w-full rounded-xl" />
    ))}
  </div>
);
