import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../../lib/axios';
import type { Enquiry } from '../../lib/types';

function timeAgo(dateStr: string) {
  const seconds = Math.floor(
    (Date.now() - new Date(dateStr).getTime()) / 1000,
  );
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

const AVATAR_COLORS = [
  'bg-indigo-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-violet-500',
  'bg-cyan-500',
  'bg-pink-500',
  'bg-teal-500',
];

function avatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export default function Enquiries() {
  const { data: enquiries, isLoading } = useQuery({
    queryKey: ['myEnquiries'],
    queryFn: async () => {
      const res = await api.get<Enquiry[]>('/enquiries');
      return res.data;
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Received Enquiries
        </h1>
        <span className="text-sm text-gray-400">
          {enquiries?.length ?? 0} total
        </span>
      </div>

      {enquiries?.length === 0 && (
        <div className="text-center py-16">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-gray-500">No enquiries yet.</p>
          <p className="text-sm text-gray-400 mt-1">
            Enquiries from seekers will appear here.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {enquiries?.map((enq) => (
          <div
            key={enq.id}
            className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
          >
            {/* Property badge */}
            {enq.property && (
              <div className="bg-indigo-50 px-4 py-2 border-b border-indigo-100">
                <Link
                  to={`/properties/${enq.propertyId}`}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-800 hover:underline truncate block"
                >
                  {enq.property.title}
                </Link>
              </div>
            )}

            <div className="p-4">
              {/* Header: Avatar + Name + Time */}
              <div className="flex items-start gap-3 mb-3">
                <div
                  className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-semibold ${avatarColor(enq.name)}`}
                >
                  {getInitials(enq.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-gray-900 text-sm truncate">
                      {enq.name}
                    </h3>
                    <span className="text-xs text-gray-400 whitespace-nowrap">
                      {timeAgo(enq.createdAt)}
                    </span>
                  </div>
                  {enq.seeker && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-full mt-0.5">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                      Registered User
                    </span>
                  )}
                </div>
              </div>

              {/* Message */}
              <p className="text-sm text-gray-600 leading-relaxed mb-3">
                {enq.message}
              </p>

              {/* Contact info */}
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                <a
                  href={`mailto:${enq.email}`}
                  className="flex items-center gap-1 hover:text-indigo-600 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  {enq.email}
                </a>
                <a
                  href={`tel:${enq.phone}`}
                  className="flex items-center gap-1 hover:text-indigo-600 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  {enq.phone}
                </a>
              </div>
            </div>

            {/* Footer */}
            <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
              <span className="text-[11px] text-gray-400">
                {new Date(enq.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
              <a
                href={`mailto:${enq.email}?subject=Re: Property Enquiry&body=Hi ${enq.name},%0A%0AThank you for your enquiry.`}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
              >
                Reply via Email
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
