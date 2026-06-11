import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  location: z.string().min(1, 'Location is required'),
  price: z.coerce.number().int().min(0),
  bhk: z.coerce.number().int().min(0),
  propertyType: z.enum(['APARTMENT', 'HOUSE', 'VILLA', 'PLOT']),
  listingType: z.enum(['SALE', 'RENT']),
  areaSqft: z.coerce.number().int().min(0).optional().or(z.literal('')),
  images: z.string(),
});

export type PropertyFormData = {
  title: string;
  description: string;
  location: string;
  price: number;
  bhk: number;
  propertyType: 'APARTMENT' | 'HOUSE' | 'VILLA' | 'PLOT';
  listingType: 'SALE' | 'RENT';
  areaSqft?: number | null;
  images: string[];
};

interface Props {
  defaultValues?: Partial<PropertyFormData>;
  onSubmit: (data: PropertyFormData) => Promise<void>;
  submitLabel: string;
}

export default function PropertyForm({ defaultValues, onSubmit, submitLabel }: Props) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: defaultValues?.title || '',
      description: defaultValues?.description || '',
      location: defaultValues?.location || '',
      price: defaultValues?.price || 0,
      bhk: defaultValues?.bhk || 0,
      propertyType: defaultValues?.propertyType || 'APARTMENT',
      listingType: defaultValues?.listingType || 'SALE',
      areaSqft: defaultValues?.areaSqft || '',
      images: defaultValues?.images?.join(', ') || '',
    },
  });

  const handleFormSubmit = async (data: any) => {
    const payload: PropertyFormData = {
      ...data,
      areaSqft: data.areaSqft ? Number(data.areaSqft) : null,
      images: data.images
        .split(',')
        .map((s: string) => s.trim())
        .filter(Boolean),
    };
    await onSubmit(payload);
  };

  const inputClass = 'w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500';

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4 max-w-2xl">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
        <input {...register('title')} className={inputClass} />
        {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message as string}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea {...register('description')} rows={4} className={inputClass} />
        {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message as string}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
          <input {...register('location')} className={inputClass} />
          {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location.message as string}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
          <input type="number" {...register('price')} className={inputClass} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">BHK</label>
          <input type="number" {...register('bhk')} className={inputClass} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Property Type</label>
          <select {...register('propertyType')} className={inputClass}>
            <option value="APARTMENT">Apartment</option>
            <option value="HOUSE">House</option>
            <option value="VILLA">Villa</option>
            <option value="PLOT">Plot</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Listing Type</label>
          <select {...register('listingType')} className={inputClass}>
            <option value="SALE">Sale</option>
            <option value="RENT">Rent</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Area (sqft, optional)</label>
        <input type="number" {...register('areaSqft')} className={inputClass} />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Image URLs (comma-separated)</label>
        <input {...register('images')} className={inputClass} placeholder="https://example.com/img1.jpg, https://example.com/img2.jpg" />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 text-sm"
      >
        {isSubmitting ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}
