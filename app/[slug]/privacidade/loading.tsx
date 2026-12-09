import { Skeleton } from "@/components/ui/skeleton";

export default function PrivacyLoading() {
  return (
    <div
      role="status"
      className="mx-auto w-full max-w-[760px] px-4 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Carregando aviso de privacidade"
    >
      <Skeleton className="mb-6 h-6 w-40" />
      <div className="mb-7 flex flex-col gap-3 border-b border-[var(--border)] pb-6">
        <Skeleton className="h-9 w-3/5" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-44" />
      </div>
      <div className="flex flex-col gap-4">
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-6 w-2/5" />
        <Skeleton className="h-24 w-full" />
      </div>
    </div>
  );
}
