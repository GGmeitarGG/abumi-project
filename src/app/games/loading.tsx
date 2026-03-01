import { GridSkeleton } from "@/components/ui/Skeleton";

export default function GamesLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex flex-col items-center gap-3">
        <div className="h-8 w-48 animate-pulse-soft rounded-xl bg-edge" />
        <div className="h-5 w-64 animate-pulse-soft rounded-lg bg-edge" />
      </div>
      <GridSkeleton count={6} />
    </div>
  );
}
