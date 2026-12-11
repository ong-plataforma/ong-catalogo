import { Skeleton } from "@/components/ui/skeleton";

export default function PrivacyLoading() {
  return (
    <div
      role="status"
      className="mx-auto w-full max-w-[768px] px-4 sm:px-6"
      aria-busy="true"
      aria-label="Carregando aviso de privacidade"
    >
      <Skeleton className="mb-3 h-11 w-24" />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-9 w-3/5" />
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-6 w-2/5" />
        <Skeleton className="h-24 w-full" />
      </div>
    </div>
  );
}
