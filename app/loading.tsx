export default function RootLoading() {
  return (
    <div className="min-h-screen bg-canvas">
      <div className="h-16 bg-surface border-b border-border" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="h-64 rounded-2xl bg-surface-subtle animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-80 rounded-2xl bg-surface border border-border animate-pulse"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
