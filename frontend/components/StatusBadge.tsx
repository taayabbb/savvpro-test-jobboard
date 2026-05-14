type Status = 'pending' | 'shortlisted' | 'offered' | 'rejected';

const statusStyles: Record<Status, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  shortlisted: 'bg-blue-100 text-blue-800',
  offered: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

export default function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusStyles[status] ?? 'bg-gray-100 text-gray-800'}`}
    >
      {status}
    </span>
  );
}
