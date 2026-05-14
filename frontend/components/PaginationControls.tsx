interface PaginationControlsProps {
  page: number;
  per_page: number;
  total_count: number;
  onPageChange: (page: number) => void;
}

export default function PaginationControls({
  page,
  per_page,
  total_count,
  onPageChange,
}: PaginationControlsProps) {
  const totalPages = Math.ceil(total_count / per_page);
  const from = total_count === 0 ? 0 : (page - 1) * per_page + 1;
  const to = Math.min(page * per_page, total_count);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 py-4">
      <p className="text-sm text-gray-600">
        Showing <span className="font-medium">{from}–{to}</span> of{' '}
        <span className="font-medium">{total_count}</span> results
      </p>

      <div className="flex items-center gap-3">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="px-3 py-1.5 text-sm font-medium rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Previous
        </button>

        <span className="text-sm text-gray-700">
          Page <span className="font-medium">{page}</span> of{' '}
          <span className="font-medium">{totalPages || 1}</span>
        </span>

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="px-3 py-1.5 text-sm font-medium rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Next
        </button>
      </div>
    </div>
  );
}
