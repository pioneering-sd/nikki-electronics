import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="container-site pb-24" role="status" aria-label="Loading product">
      <Skeleton className="my-6 h-4 w-64" />
      <div className="grid gap-10 lg:grid-cols-12">
        <Skeleton className="aspect-square lg:col-span-7" />
        <div className="space-y-5 lg:col-span-5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-12 w-4/5" />
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-28" />
          <Skeleton className="h-13" />
        </div>
      </div>
    </div>
  );
}
