import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../lib/axios';
import PropertyForm, { type PropertyFormData } from '../../components/PropertyForm';

export default function NewProperty() {
  const navigate = useNavigate();

  const handleSubmit = async (data: PropertyFormData) => {
    try {
      await api.post('/properties', data);
      toast.success('Property created!');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create property');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Add New Property</h1>
      <PropertyForm onSubmit={handleSubmit} submitLabel="Create Property" />
    </div>
  );
}
