export default function MapLoading() {
  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <div className="h-16 bg-surface border-b border-border" />
      <div className="flex-1 flex">
        <div className="hidden lg:block w-[430px] border-r border-border p-4 space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-24 rounded-2xl bg-surface border border-border animate-pulse"
            />
          ))}
        </div>
        <div className="flex-1 bg-surface-subtle animate-pulse" />
      </div>
    </div>
  );
}
