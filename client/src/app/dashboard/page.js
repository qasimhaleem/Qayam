import { Suspense } from 'react';
import DashboardClient from '@/components/dashboard/DashboardClient';

export const metadata = {
  title: 'Warden Dashboard',
  robots: { index: false, follow: false },
};

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-canvas text-sm text-ink-muted">
          Loading Warden Portal...
        </div>
      }
    >
      <DashboardClient />
    </Suspense>
  );
}
