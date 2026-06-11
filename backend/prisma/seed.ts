import { PrismaClient, Role, PropertyType, ListingType } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 10);

  // Create users
  const agent1 = await prisma.user.upsert({
    where: { email: 'agent1@example.com' },
    update: {},
    create: {
      name: 'Rahul Sharma',
      email: 'agent1@example.com',
      passwordHash,
      role: Role.AGENT,
    },
  });

  const agent2 = await prisma.user.upsert({
    where: { email: 'agent2@example.com' },
    update: {},
    create: {
      name: 'Priya Patel',
      email: 'agent2@example.com',
      passwordHash,
      role: Role.AGENT,
    },
  });

  const seeker = await prisma.user.upsert({
    where: { email: 'seeker@example.com' },
    update: {},
    create: {
      name: 'Amit Kumar',
      email: 'seeker@example.com',
      passwordHash,
      role: Role.SEEKER,
    },
  });

  // Create properties
  const properties = await Promise.all([
    prisma.property.create({
      data: {
        title: 'Modern 2BHK Apartment in Bandra',
        description: 'Spacious 2BHK apartment with sea view, modern kitchen, and 24/7 security.',
        location: 'Bandra, Mumbai',
        price: 15000000,
        bhk: 2,
        propertyType: PropertyType.APARTMENT,
        listingType: ListingType.SALE,
        areaSqft: 1100,
        images: ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800'],
        agentId: agent1.id,
      },
    }),
    prisma.property.create({
      data: {
        title: 'Luxury 3BHK Villa in Whitefield',
        description: 'Premium villa with private garden, swimming pool, and clubhouse access.',
        location: 'Whitefield, Bangalore',
        price: 25000000,
        bhk: 3,
        propertyType: PropertyType.VILLA,
        listingType: ListingType.SALE,
        areaSqft: 2500,
        images: ['https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800'],
        agentId: agent1.id,
      },
    }),
    prisma.property.create({
      data: {
        title: '1BHK Flat for Rent in Koramangala',
        description: 'Cozy 1BHK flat near tech parks, fully furnished with modern amenities.',
        location: 'Koramangala, Bangalore',
        price: 25000,
        bhk: 1,
        propertyType: PropertyType.APARTMENT,
        listingType: ListingType.RENT,
        areaSqft: 650,
        images: ['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'],
        agentId: agent1.id,
      },
    }),
    prisma.property.create({
      data: {
        title: 'Residential Plot in Noida Extension',
        description: 'Prime residential plot in a gated community with all amenities nearby.',
        location: 'Noida Extension, Delhi NCR',
        price: 8000000,
        bhk: 0,
        propertyType: PropertyType.PLOT,
        listingType: ListingType.SALE,
        areaSqft: 1800,
        images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800'],
        agentId: agent2.id,
      },
    }),
    prisma.property.create({
      data: {
        title: 'Spacious 4BHK House in Jubilee Hills',
        description: 'Independent house with terrace, garden, and parking for 3 cars.',
        location: 'Jubilee Hills, Hyderabad',
        price: 35000000,
        bhk: 4,
        propertyType: PropertyType.HOUSE,
        listingType: ListingType.SALE,
        areaSqft: 3200,
        images: ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800'],
        agentId: agent2.id,
      },
    }),
    prisma.property.create({
      data: {
        title: '2BHK Apartment for Rent in Andheri',
        description: 'Well-maintained 2BHK with balcony, near metro station and malls.',
        location: 'Andheri, Mumbai',
        price: 45000,
        bhk: 2,
        propertyType: PropertyType.APARTMENT,
        listingType: ListingType.RENT,
        areaSqft: 950,
        images: ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'],
        agentId: agent2.id,
      },
    }),
    prisma.property.create({
      data: {
        title: '3BHK Villa for Rent in Gurgaon',
        description: 'Furnished villa in DLF Phase 3, close to Cyber Hub and offices.',
        location: 'Gurgaon, Delhi NCR',
        price: 85000,
        bhk: 3,
        propertyType: PropertyType.VILLA,
        listingType: ListingType.RENT,
        areaSqft: 2000,
        images: ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800'],
        agentId: agent1.id,
      },
    }),
    prisma.property.create({
      data: {
        title: '1BHK Studio in Pune Hinjewadi',
        description: 'Compact studio apartment ideal for IT professionals, near IT Park.',
        location: 'Hinjewadi, Pune',
        price: 6500000,
        bhk: 1,
        propertyType: PropertyType.APARTMENT,
        listingType: ListingType.SALE,
        areaSqft: 500,
        images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'],
        agentId: agent2.id,
      },
    }),
  ]);

  // Create enquiries
  await Promise.all([
    prisma.enquiry.create({
      data: {
        propertyId: properties[0].id,
        name: 'Amit Kumar',
        email: 'seeker@example.com',
        phone: '+91-9876543210',
        message: 'I am interested in this property. Can I schedule a visit this weekend?',
        seekerId: seeker.id,
      },
    }),
    prisma.enquiry.create({
      data: {
        propertyId: properties[1].id,
        name: 'Sneha Reddy',
        email: 'sneha@example.com',
        phone: '+91-9876543211',
        message: 'What is the possession date for this villa? Are there any maintenance charges?',
      },
    }),
    prisma.enquiry.create({
      data: {
        propertyId: properties[4].id,
        name: 'Vikram Singh',
        email: 'vikram@example.com',
        phone: '+91-9876543212',
        message: 'Is the price negotiable? I would like to visit the house next week.',
      },
    }),
  ]);

  console.log('Seed completed successfully!');
  console.log('Test credentials (all users): Password123!');
  console.log('Agents: agent1@example.com, agent2@example.com');
  console.log('Seeker: seeker@example.com');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
