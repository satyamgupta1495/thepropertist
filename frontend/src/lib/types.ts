export type Role = 'AGENT' | 'SEEKER';
export type PropertyType = 'APARTMENT' | 'HOUSE' | 'VILLA' | 'PLOT';
export type ListingType = 'SALE' | 'RENT';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface Property {
  id: string;
  title: string;
  description: string;
  location: string;
  price: number;
  bhk: number;
  propertyType: PropertyType;
  listingType: ListingType;
  areaSqft: number | null;
  images: string[];
  agentId: string;
  agent?: { id: string; name: string; email: string };
  _count?: { enquiries: number };
  createdAt: string;
  updatedAt: string;
}

export interface Enquiry {
  id: string;
  propertyId: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  seekerId: string | null;
  property?: { id: string; title: string };
  seeker?: { id: string; name: string; email: string } | null;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}
