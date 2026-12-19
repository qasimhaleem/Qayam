'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DashboardShell from '@/components/dashboard/DashboardShell';
import HostelEditorForm from '@/components/dashboard/HostelEditorForm';

export default function EditHostelPage() {
  const { id } = useParams();
  const router = useRouter();
  const [warden, setWarden] = useState(null);
  const [hostel, setHostel] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    async function load() {
      try {
        const [meRes, hostelRes] = await Promise.all([
          fetch('/api/auth/me', { headers }),
          fetch(`/api/hostels/${id}`, { headers }),
        ]);

        const meData = await meRes.json();
        if (!meRes.ok || !meData.success || !meData.data) {
          router.replace('/login');
          return;
        }
        setWarden(meData.data);

        const hostelData = await hostelRes.json();
        if (!hostelRes.ok || !hostelData.success || !hostelData.data) {
          setError(hostelData.error || 'Hostel not found.');
          return;
        }

        setHostel(hostelData.data);
      } catch {
        setError('Could not load hostel details.');
      } finally {
        setLoading(false);
      }
    }

    if (id) load();
  }, [id, router]);

  return (
    <DashboardShell warden={warden}>
      {loading ? (
        <div className="p-10 rounded-2xl bg-surface border border-border text-center text-sm text-ink-muted animate-pulse">
          Loading hostel details...
        </div>
      ) : error ? (
        <div className="p-8 rounded-2xl bg-error-soft text-error text-sm font-semibold">
          {error}
        </div>
      ) : (
        <HostelEditorForm initialHostel={hostel} wardenName={warden?.name || ''} />
      )}
    </DashboardShell>
  );
}
