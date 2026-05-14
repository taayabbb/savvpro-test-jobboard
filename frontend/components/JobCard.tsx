import Link from 'next/link';

interface JobCardProps {
  id: number;
  title: string;
  department: string;
  location: string;
  salary_min?: number | null;
  salary_max?: number | null;
  deadline?: string | null;
  required_skills?: string[];
}

function formatSalary(min?: number | null, max?: number | null): string | null {
  if (!min && !max) return null;
  const fmt = (n: number) => `$${n.toLocaleString()}`;
  if (min && max) return `${fmt(min)} - ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
  return `Up to ${fmt(max!)}`;
}

function formatDeadline(date?: string | null): string | null {
  if (!date) return null;
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function JobCard({
  id,
  title,
  department,
  location,
  salary_min,
  salary_max,
  deadline,
  required_skills = [],
}: JobCardProps) {
  const salary = formatSalary(salary_min, salary_max);
  const deadlineStr = formatDeadline(deadline);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 border-l-4 border-l-green-500 p-6 flex flex-col gap-3 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <Link
          href={`/jobs/${id}`}
          className="text-xl font-semibold text-gray-900 hover:text-green-700 transition-colors"
        >
          {title}
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {department}
        </span>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
          {location}
        </span>
      </div>

      {salary && (
        <p className="text-sm text-gray-600 font-medium">{salary}</p>
      )}

      {deadlineStr && (
        <p className="text-sm text-gray-500">
          <span className="font-medium">Deadline:</span> {deadlineStr}
        </p>
      )}

      {required_skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {required_skills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700"
            >
              {skill}
            </span>
          ))}
        </div>
      )}

      <div className="mt-auto pt-2">
        <Link
          href={`/jobs/${id}`}
          className="inline-block bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-md transition-colors"
        >
          Apply Now
        </Link>
      </div>
    </div>
  );
}
