import { useQuery } from '@tanstack/react-query';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../lib/axios';
import type { PaginatedResponse, Property } from '../lib/types';

const propertyTypes = ['', 'APARTMENT', 'HOUSE', 'VILLA', 'PLOT'];
const listingTypes = ['', 'SALE', 'RENT'];

function formatPrice(price: number, _listingType: string) {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(1)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(1)} L`;
  return `₹${price.toLocaleString('en-IN')}`;
}

export default function Listings() {
  const [params, setParams] = useSearchParams();

  const page = Number(params.get('page')) || 1;
  const location = params.get('location') || '';
  const bhk = params.get('bhk') || '';
  const minPrice = params.get('minPrice') || '';
  const maxPrice = params.get('maxPrice') || '';
  const listingType = params.get('listingType') || '';
  const propertyType = params.get('propertyType') || '';

  const { data, isLoading } = useQuery({
    queryKey: ['properties', { page, location, bhk, minPrice, maxPrice, listingType, propertyType }],
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      queryParams.set('page', String(page));
      queryParams.set('limit', '9');
      if (location) queryParams.set('location', location);
      if (bhk) queryParams.set('bhk', bhk);
      if (minPrice) queryParams.set('minPrice', minPrice);
      if (maxPrice) queryParams.set('maxPrice', maxPrice);
      if (listingType) queryParams.set('listingType', listingType);
      if (propertyType) queryParams.set('propertyType', propertyType);
      const res = await api.get<PaginatedResponse<Property>>(`/properties?${queryParams}`);
      return res.data;
    },
  });

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.set('page', '1');
    setParams(next);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Property Listings</h1>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm mb-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <input
          type="text"
          placeholder="Search location..."
          value={location}
          onChange={(e) => setFilter('location', e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <select
          value={bhk}
          onChange={(e) => setFilter('bhk', e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value="">Any BHK</option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>{n} BHK</option>
          ))}
          <option value="0">Plot</option>
        </select>
        <input
          type="number"
          placeholder="Min price"
          value={minPrice}
          onChange={(e) => setFilter('minPrice', e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md text-sm"
        />
        <input
          type="number"
          placeholder="Max price"
          value={maxPrice}
          onChange={(e) => setFilter('maxPrice', e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md text-sm"
        />
        <select
          value={listingType}
          onChange={(e) => setFilter('listingType', e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          {listingTypes.map((t) => (
            <option key={t} value={t}>{t || 'Buy/Rent'}</option>
          ))}
        </select>
        <select
          value={propertyType}
          onChange={(e) => setFilter('propertyType', e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          {propertyTypes.map((t) => (
            <option key={t} value={t}>{t || 'All Types'}</option>
          ))}
        </select>
      </div>

      {isLoading && <p className="text-gray-500">Loading...</p>}

      {data && data.data.length === 0 && (
        <p className="text-gray-500 text-center py-12">No properties found matching your filters.</p>
      )}

      {/* Property Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data?.data.map((property) => (
          <Link
            key={property.id}
            to={`/properties/${property.id}`}
            className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow"
          >
            <div className="h-48 bg-gray-200">
              {property.images[0] ? (
                <img
                  src={property.images[0]}
                  alt={property.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  No Image
                </div>
              )}
            </div>
            <div className="p-4">
              <div className="flex justify-between items-start mb-2">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  property.listingType === 'SALE'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-blue-100 text-blue-700'
                }`}>
                  {property.listingType}
                </span>
                <span className="text-xs text-gray-500">{property.propertyType}</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">{property.title}</h3>
              <p className="text-sm text-gray-500 mb-2">{property.location}</p>
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-indigo-600">
                  {formatPrice(property.price, property.listingType)}
                  {property.listingType === 'RENT' && <span className="text-sm font-normal">/mo</span>}
                </span>
                <div className="text-sm text-gray-500">
                  {property.bhk > 0 && `${property.bhk} BHK`}
                  {property.areaSqft && ` · ${property.areaSqft} sqft`}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Pagination */}
      {data && data.meta.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: data.meta.totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => {
                const next = new URLSearchParams(params);
                next.set('page', String(p));
                setParams(next);
              }}
              className={`px-3 py-1 rounded-md text-sm ${
                p === page
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
