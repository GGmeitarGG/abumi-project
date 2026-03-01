export default function Loading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <span className="text-4xl animate-bounce-gentle">🏠</span>
        <div className="h-1.5 w-32 overflow-hidden rounded-full bg-edge">
          <div className="h-full w-1/2 animate-pulse-soft rounded-full bg-primary" />
        </div>
      </div>
    </div>
  );
}
