import { Skeleton } from "@/components/ui/skeleton";

export default function DonateLoading() {
  return (
    <div
      role="status"
      className="mx-auto w-full max-w-[1120px] px-4 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Carregando dados de doação"
    >
      <div className="flex flex-col gap-7">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-52" />
          <Skeleton className="h-5 w-full max-w-[460px]" />
        </div>

        <div className="rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-6">
          <Skeleton className="mb-5 h-6 w-60" />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-[268px_minmax(0,1fr)] md:gap-8">
            <Skeleton className="h-[236px] w-[236px] rounded-[12px]" />
            <div className="flex flex-col gap-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-12 w-56 rounded-[12px]" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="flex flex-col gap-3 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-5">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-2.5 w-full rounded-full" />
          </div>
          <div className="flex flex-col gap-3 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-5">
            <Skeleton className="h-5 w-3/5" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-2.5 w-full rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
