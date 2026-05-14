'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import ApplicationRow from '@/components/ApplicationRow';
import PaginationControls from '@/components/PaginationControls';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

interface StatusHistoryEntry {
  status: 'pending' | 'shortlisted' | 'offered' | 'rejected';
  note?: string;
  changed_at: string;
  changed_by?: string;
}

interface Application {
  id: number;
  applicant_name: string;
  email: string;
  years_experience: number;
  cv_summary: string;
  linkedin_url?: string;
  current_status: 'pending' | 'shortlisted' | 'offered' | 'rejected';
  status_history: StatusHistoryEntry[];
  applied_at: string;
}

interface ApplicationsResponse {
  applications: Application[];
  total_count: number;
  page: number;
  per_page: number;
}

interface JobMeta {
  id: number;
  title: string;
}

type StatusFilter = '' | 'pending' | 'shortlisted' | 'offered' | 'rejected';

export default function ApplicationsPipelinePage() {
  const { id } = useParams<{ id: string }>();

  const [job, setJob] = useState<JobMeta | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const perPage = 20;

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchJob() {
      try {
        const res = await fetch(`${API_URL}/api/jobs/${id}`);
        if (res.ok) setJob(await res.json());
      } catch {
        // non-critical
      }
    }
    fetchJob();
  }, [id]);

  useEffect(() => {
    async function fetchApplications() {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams({ page: String(page), per_page: String(perPage) });
        if (statusFilter) params.set('status', statusFilter);
        const res = await fetch(`${API_URL}/api/jobs/${id}/applications?${params}`);
        if (!res.ok) throw new Error('Failed to fetch applications');
        const data: ApplicationsResponse = await res.json();
        setApplications(data.applications ?? []);
        setTotalCount(data.total_count ?? 0);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : 'Something went wrong');
      } finally {
        setLoading(false);
      }
    }
    fetchApplications();
  }, [id, page, statusFilter]);

  const statusCounts = applications.reduce<Record<string, number>>((acc, a) => {
    acc[a.current_status] = (acc[a.current_status] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <main className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-4xl mx-auto px-4 space-y-8">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <Link href={`/jobs/${id}`} className="text-sm text-green-700 hover:underline">
              ← Back to job
            </Link>
            <h1 className="text-2xl font-bold text-gray-900 mt-1">
              Applications Pipeline{job ? ` — ${job.title}` : ''}
            </h1>
          </div>
          <span className="text-sm text-gray-500 font-medium">{totalCount} total application{totalCount !== 1 ? 's' : ''}</span>
        </div>

        <div className="flex flex-wrap gap-3">
          {(['', 'pending', 'shortlisted', 'offered', 'rejected'] as StatusFilter[]).map((s) => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`px-3 py-1.5 text-sm rounded-full border transition-colors capitalize ${
                statusFilter === s
                  ? 'bg-green-600 text-white border-green-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-green-400'
              }`}
            >
              {s === '' ? 'All' : s}
              {s !== '' && statusCounts[s] != null ? ` (${statusCounts[s]})` : ''}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="h-10 w-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="text-center py-20 text-red-600">{error}</div>
        ) : applications.length === 0 ? (
          <div className="text-center py-20 text-gray-400">No applications found</div>
        ) : (
          <>
            <div className="space-y-4">
              {applications.map((app) => (
                <ApplicationRow key={app.id} application={app} />
              ))}
            </div>

            <PaginationControls
              page={page}
              per_page={perPage}
              total_count={totalCount}
              onPageChange={(p) => setPage(p)}
            />
          </>
        )}
      </div>
    </main>
  );
}
