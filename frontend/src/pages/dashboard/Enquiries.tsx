import { useQuery } from '@tanstack/react-query';
import api from '../../lib/axios';
import type { Enquiry } from '../../lib/types';

export default function Enquiries() {
  const { data: enquiries, isLoading } = useQuery({
    queryKey: ['myEnquiries'],
    queryFn: async () => {
      const res = await api.get<Enquiry[]>('/enquiries');
      return res.data;
    },
  });

  if (isLoading) return <p className="text-gray-500">Loading...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Received Enquiries</h1>

      {enquiries?.length === 0 && (
        <p className="text-gray-500 text-center py-12">No enquiries yet.</p>
      )}

      <div className="space-y-4">
        {enquiries?.map((enq) => (
          <div key={enq.id} className="bg-white rounded-lg p-5 shadow-sm">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-semibold text-gray-900">{enq.name}</h3>
                <p className="text-sm text-gray-500">{enq.email} · {enq.phone}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">
                  {new Date(enq.createdAt).toLocaleDateString()}
                </p>
                {enq.property && (
                  <p className="text-xs text-indigo-600">{enq.property.title}</p>
                )}
              </div>
            </div>
            <p className="text-gray-600 text-sm">{enq.message}</p>
            {enq.seeker && (
              <p className="text-xs text-gray-400 mt-2">
                Registered user: {enq.seeker.name} ({enq.seeker.email})
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
