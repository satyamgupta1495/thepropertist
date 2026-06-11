import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../lib/axios';
import PropertyForm, { type PropertyFormData } from '../../components/PropertyForm';
import type { Property } from '../../lib/types';

export default function EditProperty() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: property, isLoading } = useQuery({
    queryKey: ['property', id],
    queryFn: async () => {
      const res = await api.get<Property>(`/properties/${id}`);
      return res.data;
    },
  });

  const handleSubmit = async (data: PropertyFormData) => {
    try {
      await api.patch(`/properties/${id}`, data);
      toast.success('Property updated!');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update property');
    }
  };

  if (isLoading) return <p className="text-gray-500">Loading...</p>;
  if (!property) return <p className="text-gray-500">Property not found</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Edit Property</h1>
      <PropertyForm
        defaultValues={property}
        onSubmit={handleSubmit}
        submitLabel="Save Changes"
      />
    </div>
  );
}
