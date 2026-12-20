export default function HostelDetailLoading() {
  return (
    <div className="min-h-screen bg-canvas">
      <div className="h-16 bg-surface border-b border-border" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="h-5 w-32 rounded-full bg-surface-subtle animate-pulse" />
        <div className="h-10 w-80 max-w-full rounded-xl bg-surface-subtle animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <div className="aspect-[16/9] rounded-2xl bg-surface-subtle animate-pulse" />
            <div className="h-24 rounded-2xl bg-surface border border-border animate-pulse" />
          </div>
          <div className="lg:col-span-4">
            <div className="h-80 rounded-2xl bg-surface border border-border animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}
