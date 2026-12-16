import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-sm bg-rule", className)} />;
}

export function ProductGridSkeleton({ count = 9 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 pl-px pt-px md:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="-ml-px -mt-px border border-line bg-white">
          <Skeleton className="aspect-square rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-4 w-3/5" />
            <Skeleton className="h-5 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ListingSkeleton() {
  return (
    <div className="container-site pb-24" role="status" aria-label="Loading products">
      <Skeleton className="my-6 h-4 w-48" />
      <Skeleton className="h-12 w-80 max-w-full" />
      <Skeleton className="mt-4 h-5 w-96 max-w-full" />
      <div className="mt-12 grid gap-10 lg:grid-cols-[15rem_1fr]">
        <div className="hidden space-y-5 lg:block">
          {Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-10" />)}
        </div>
        <ProductGridSkeleton />
      </div>
    </div>
  );
}
