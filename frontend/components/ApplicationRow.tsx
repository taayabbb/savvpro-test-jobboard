'use client';

import { useState } from 'react';
import StatusBadge from './StatusBadge';

type Status = 'pending' | 'shortlisted' | 'offered' | 'rejected';

interface StatusHistoryEntry {
  status: Status;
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
  current_status: Status;
  status_history: StatusHistoryEntry[];
  applied_at: string;
}

const validTransitions: Record<Status, Status[]> = {
  pending: ['shortlisted', 'rejected'],
  shortlisted: ['offered', 'rejected'],
  offered: ['rejected'],
  rejected: [],
};

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

export default function ApplicationRow({ application }: { application: Application }) {
  const [status, setStatus] = useState<Status>(application.current_status);
  const [history, setHistory] = useState<StatusHistoryEntry[]>(application.status_history ?? []);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [nextStatus, setNextStatus] = useState<Status | ''>('');
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');

  const transitions = validTransitions[status];

  async function handleUpdate() {
    if (!nextStatus) return;
    setUpdating(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/applications/${application.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus, note }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail ?? 'Update failed');
      }
      const updated = await res.json();
      setStatus(updated.current_status);
      setHistory(updated.status_history ?? []);
      setNextStatus('');
      setNote('');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Update failed');
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5">
          <p className="font-semibold text-gray-900">{application.applicant_name}</p>
          <p className="text-sm text-gray-500">{application.email}</p>
          <p className="text-sm text-gray-500">
            {application.years_experience} yr{application.years_experience !== 1 ? 's' : ''} experience
          </p>
        </div>
        <StatusBadge status={status} />
      </div>

      {application.cv_summary && (
        <p className="text-sm text-gray-700 line-clamp-3">{application.cv_summary}</p>
      )}

      <button
        onClick={() => setHistoryOpen((o) => !o)}
        className="text-xs text-blue-600 hover:underline"
      >
        {historyOpen ? 'Hide' : 'Show'} status history ({history.length})
      </button>

      {historyOpen && (
        <ol className="relative border-l border-gray-200 ml-2 space-y-3 pl-4">
          {history.map((entry, i) => (
            <li key={i}>
              <span className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border border-white bg-gray-400" />
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge status={entry.status} />
                <span className="text-xs text-gray-400">
                  {new Date(entry.changed_at).toLocaleString()}
                </span>
              </div>
              {entry.note && (
                <p className="text-xs text-gray-600 mt-0.5">{entry.note}</p>
              )}
            </li>
          ))}
        </ol>
      )}

      {transitions.length > 0 && (
        <div className="border-t border-gray-100 pt-4 space-y-3">
          <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">Update Status</p>
          <div className="flex flex-wrap gap-3">
            <select
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value as Status | '')}
              className="text-sm border border-gray-300 rounded-md px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="">Select new status…</option>
              {transitions.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a note (optional)"
            rows={2}
            className="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
          <button
            onClick={handleUpdate}
            disabled={!nextStatus || updating}
            className="px-4 py-1.5 text-sm font-medium bg-green-600 hover:bg-green-700 text-white rounded-md disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {updating ? 'Updating…' : 'Update'}
          </button>
        </div>
      )}
    </div>
  );
}
