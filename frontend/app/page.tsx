'use client';

import { useCallback, useEffect, useState } from 'react';
import JobCard from '@/components/JobCard';
import PaginationControls from '@/components/PaginationControls';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

interface Job {
  id: number;
  title: string;
  department: string;
  location: string;
  salary_min?: number | null;
  salary_max?: number | null;
  deadline?: string | null;
  required_skills?: string[];
}

interface JobsResponse {
  jobs: Job[];
  total_count: number;
  page: number;
  per_page: number;
}

export default function JobListingsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const perPage = 10;

  const [searchQuery, setSearchQuery] = useState('');
  const [department, setDepartment] = useState('');
  const [location, setLocation] = useState('');
  const [departments, setDepartments] = useState<string[]>([]);
  const [locations, setLocations] = useState<string[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        page: String(page),
        per_page: String(perPage),
      });
      if (department) params.set('department', department);
      if (location) params.set('location', location);

      const res = await fetch(`${API_URL}/api/jobs?${params}`);
      if (!res.ok) throw new Error('Failed to fetch jobs');
      const data: JobsResponse = await res.json();
      setJobs(data.jobs ?? []);
      setTotalCount(data.total_count ?? 0);

      setDepartments((prev) => {
        const incoming = [...new Set((data.jobs ?? []).map((j) => j.department).filter(Boolean))];
        return prev.length === 0 ? incoming : prev;
      });
      setLocations((prev) => {
        const incoming = [...new Set((data.jobs ?? []).map((j) => j.location).filter(Boolean))];
        return prev.length === 0 ? incoming : prev;
      });
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, [page, department, location]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const filteredJobs = searchQuery
    ? jobs.filter((j) => j.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : jobs;

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Open Positions</h1>
          <p className="text-gray-500 mt-1">Find your next opportunity</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Search by title…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 border border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <select
            value={department}
            onChange={(e) => { setDepartment(e.target.value); setPage(1); }}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <select
            value={location}
            onChange={(e) => { setLocation(e.target.value); setPage(1); }}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="">All Locations</option>
            {locations.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="h-10 w-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="text-center py-20 text-red-600">{error}</div>
        ) : (
          <>
            <p className="text-sm text-gray-600">
              <span className="font-semibold">{totalCount}</span> job{totalCount !== 1 ? 's' : ''} found
            </p>

            {filteredJobs.length === 0 ? (
              <div className="text-center py-20 text-gray-400">No jobs found</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredJobs.map((job) => (
                  <JobCard key={job.id} {...job} required_skills={job.required_skills ?? []} />
                ))}
              </div>
            )}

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
