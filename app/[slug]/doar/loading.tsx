import { Skeleton } from "@/components/ui/skeleton";

export default function DonateLoading() {
  return (
    <div
      role="status"
      className="mx-auto w-full max-w-[768px] px-4 sm:px-6 lg:max-w-[1280px] lg:px-16"
      aria-busy="true"
      aria-label="Carregando dados de doação"
    >
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[480px_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          <h1 className="text-2xl font-semibold leading-normal tracking-[-0.2px] text-[var(--foreground)] sm:text-[2rem]">
            Doar por Pix
          </h1>
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-[200px] w-[200px]" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold leading-normal tracking-[-0.2px] text-[var(--foreground)]">
            Campanhas
          </h2>
          <Skeleton className="h-[140px] w-full" />
          <Skeleton className="h-[140px] w-full" />
        </div>
      </div>
    </div>
  );
}
