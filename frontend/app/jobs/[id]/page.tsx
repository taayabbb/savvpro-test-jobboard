'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

interface Job {
  id: number;
  title: string;
  department: string;
  location: string;
  description: string;
  salary_min?: number | null;
  salary_max?: number | null;
  deadline?: string | null;
  max_applicants?: number | null;
  applicant_count?: number;
  required_skills?: string[];
}

function formatSalary(min?: number | null, max?: number | null): string | null {
  if (!min && !max) return null;
  const fmt = (n: number) => `$${n.toLocaleString()}`;
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
  return `Up to ${fmt(max!)}`;
}

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const [form, setForm] = useState({
    applicant_name: '',
    email: '',
    years_experience: '',
    cv_summary: '',
    linkedin_url: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    async function fetchJob() {
      try {
        const res = await fetch(`${API_URL}/api/jobs/${id}`);
        if (!res.ok) throw new Error('Job not found');
        setJob(await res.json());
      } catch (e: unknown) {
        setFetchError(e instanceof Error ? e.message : 'Failed to load job');
      } finally {
        setLoading(false);
      }
    }
    fetchJob();
  }, [id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');
    setSubmitSuccess('');
    try {
      const res = await fetch(`${API_URL}/api/jobs/${id}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          years_experience: Number(form.years_experience),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail ?? 'Application failed');
      }
      setSubmitSuccess('Application submitted successfully! We will be in touch.');
      setForm({ applicant_name: '', email: '', years_experience: '', cv_summary: '', linkedin_url: '' });
    } catch (e: unknown) {
      setSubmitError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="h-10 w-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (fetchError || !job) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <p className="text-red-600">{fetchError || 'Job not found'}</p>
        <Link href="/" className="text-green-700 hover:underline text-sm">← Back to jobs</Link>
      </div>
    );
  }

  const salary = formatSalary(job.salary_min, job.salary_max);
  const spotsLeft = job.max_applicants != null && job.applicant_count != null
    ? job.max_applicants - job.applicant_count
    : null;

  return (
    <main className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-3xl mx-auto px-4 space-y-8">
        <Link href="/" className="text-sm text-green-700 hover:underline">← Back to jobs</Link>

        <div className="bg-white rounded-lg border border-gray-200 p-8 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{job.title}</h1>
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                {job.department}
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                {job.location}
              </span>
            </div>
          </div>

          {salary && (
            <p className="text-gray-700 font-medium">Salary: {salary}</p>
          )}

          {job.deadline && (
            <p className="text-sm text-gray-500">
              <span className="font-medium">Application Deadline:</span>{' '}
              {new Date(job.deadline).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          )}

          {spotsLeft !== null && (
            <p className="text-sm text-gray-500">
              <span className="font-medium">Spots remaining:</span> {spotsLeft}
            </p>
          )}

          {job.description && (
            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2">About the Role</h2>
              <p className="text-gray-700 whitespace-pre-line">{job.description}</p>
            </div>
          )}

          {(job.required_skills ?? []).length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-2">Required Skills</h2>
              <div className="flex flex-wrap gap-2">
                {(job.required_skills ?? []).map((skill) => (
                  <span key={skill} className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Apply for this Position</h2>

          {submitSuccess ? (
            <div className="bg-green-50 border border-green-200 rounded-md p-4 text-green-800 text-sm">
              {submitSuccess}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.applicant_name}
                  onChange={(e) => setForm({ ...form, applicant_name: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Years of Experience *</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={form.years_experience}
                  onChange={(e) => setForm({ ...form, years_experience: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CV Summary * <span className="text-gray-400 font-normal">({form.cv_summary.length}/1000)</span>
                </label>
                <textarea
                  required
                  maxLength={1000}
                  rows={5}
                  value={form.cv_summary}
                  onChange={(e) => setForm({ ...form, cv_summary: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn URL <span className="text-gray-400 font-normal">(optional)</span></label>
                <input
                  type="text"
                  value={form.linkedin_url}
                  onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              {submitError && (
                <div className="bg-red-50 border border-red-200 rounded-md p-3 text-red-700 text-sm">
                  {submitError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-md text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Submitting…' : 'Submit Application'}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
