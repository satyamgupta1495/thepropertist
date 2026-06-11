import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api from '../lib/axios';
import type { Property } from '../lib/types';

const enquirySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email(),
  phone: z.string().min(1, 'Phone is required'),
  message: z.string().min(1, 'Message is required'),
});
type EnquiryForm = z.infer<typeof enquirySchema>;

function formatPrice(price: number, _listingType: string) {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(1)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(1)} L`;
  return `₹${price.toLocaleString('en-IN')}`;
}

export default function PropertyDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: property, isLoading } = useQuery({
    queryKey: ['property', id],
    queryFn: async () => {
      const res = await api.get<Property>(`/properties/${id}`);
      return res.data;
    },
  });

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<EnquiryForm>({
    resolver: zodResolver(enquirySchema),
  });

  const onSubmit = async (data: EnquiryForm) => {
    try {
      await api.post(`/properties/${id}/enquiries`, data);
      toast.success('Enquiry sent successfully!');
      reset();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to send enquiry');
    }
  };

  if (isLoading) return <p className="text-gray-500">Loading...</p>;
  if (!property) return <p className="text-gray-500">Property not found</p>;

  return (
    <div>
      <Link to="/" className="text-indigo-600 hover:underline text-sm mb-4 inline-block">
        &larr; Back to listings
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2">
          {/* Image */}
          <div className="h-80 bg-gray-200 rounded-lg overflow-hidden mb-6">
            {property.images[0] ? (
              <img src={property.images[0]} alt={property.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
            )}
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                property.listingType === 'SALE' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
              }`}>
                {property.listingType}
              </span>
              <span className="text-xs text-gray-500">{property.propertyType}</span>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 mb-2">{property.title}</h1>
            <p className="text-gray-500 mb-4">{property.location}</p>

            <div className="text-3xl font-bold text-indigo-600 mb-6">
              {formatPrice(property.price, property.listingType)}
              {property.listingType === 'RENT' && <span className="text-lg font-normal">/mo</span>}
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6 text-sm">
              {property.bhk > 0 && (
                <div className="bg-gray-50 p-3 rounded-md text-center">
                  <div className="font-semibold text-gray-900">{property.bhk} BHK</div>
                  <div className="text-gray-500">Bedrooms</div>
                </div>
              )}
              {property.areaSqft && (
                <div className="bg-gray-50 p-3 rounded-md text-center">
                  <div className="font-semibold text-gray-900">{property.areaSqft} sqft</div>
                  <div className="text-gray-500">Area</div>
                </div>
              )}
              <div className="bg-gray-50 p-3 rounded-md text-center">
                <div className="font-semibold text-gray-900">{property.propertyType}</div>
                <div className="text-gray-500">Type</div>
              </div>
            </div>

            <h2 className="text-lg font-semibold mb-2">Description</h2>
            <p className="text-gray-600 whitespace-pre-line">{property.description}</p>

            {property.agent && (
              <div className="mt-6 pt-6 border-t">
                <h2 className="text-lg font-semibold mb-2">Listed by</h2>
                <p className="text-gray-900">{property.agent.name}</p>
                <p className="text-gray-500 text-sm">{property.agent.email}</p>
              </div>
            )}
          </div>
        </div>

        {/* Enquiry form */}
        <div className="bg-white rounded-lg p-6 shadow-sm h-fit sticky top-24">
          <h2 className="text-lg font-semibold mb-4">Interested? Send an enquiry</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <div>
              <input
                {...register('name')}
                placeholder="Your name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <input
                {...register('email')}
                type="email"
                placeholder="Email"
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <input
                {...register('phone')}
                placeholder="Phone number"
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
            </div>
            <div>
              <textarea
                {...register('message')}
                placeholder="Your message"
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message.message}</p>}
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 text-sm"
            >
              {isSubmitting ? 'Sending...' : 'Send Enquiry'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
