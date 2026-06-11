import { PrismaClient, Role, PropertyType, ListingType } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

function randomDate(monthsAgo: number): Date {
  const now = new Date();
  const past = new Date();
  past.setMonth(past.getMonth() - monthsAgo);
  return new Date(
    past.getTime() + Math.random() * (now.getTime() - past.getTime()),
  );
}

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 10);

  // Create users
  const agent1 = await prisma.user.upsert({
    where: { email: 'agent1@example.com' },
    update: {},
    create: {
      name: 'Satyam Gupta',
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

  // Clean existing data
  await prisma.propertyView.deleteMany();
  await prisma.enquiry.deleteMany();
  await prisma.property.deleteMany();

  // Create properties - varied types and locations for both agents
  const properties = await Promise.all([
    // Agent 1 properties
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
        createdAt: randomDate(5),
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
        createdAt: randomDate(4),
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
        createdAt: randomDate(3),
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
        createdAt: randomDate(2),
      },
    }),
    prisma.property.create({
      data: {
        title: '4BHK Penthouse in Powai',
        description: 'Luxury penthouse with lake view, private terrace, and smart home features.',
        location: 'Powai, Mumbai',
        price: 45000000,
        bhk: 4,
        propertyType: PropertyType.APARTMENT,
        listingType: ListingType.SALE,
        areaSqft: 3500,
        images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'],
        agentId: agent1.id,
        createdAt: randomDate(1),
      },
    }),
    prisma.property.create({
      data: {
        title: '2BHK House in Indiranagar',
        description: 'Charming independent house in prime location with garden.',
        location: 'Indiranagar, Bangalore',
        price: 18000000,
        bhk: 2,
        propertyType: PropertyType.HOUSE,
        listingType: ListingType.SALE,
        areaSqft: 1400,
        images: ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800'],
        agentId: agent1.id,
        createdAt: randomDate(1),
      },
    }),
    // Agent 2 properties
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
        createdAt: randomDate(5),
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
        createdAt: randomDate(4),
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
        createdAt: randomDate(3),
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
        createdAt: randomDate(2),
      },
    }),
    prisma.property.create({
      data: {
        title: '3BHK Apartment in Wakad',
        description: 'Newly constructed 3BHK with modular kitchen and parking.',
        location: 'Wakad, Pune',
        price: 9500000,
        bhk: 3,
        propertyType: PropertyType.APARTMENT,
        listingType: ListingType.SALE,
        areaSqft: 1350,
        images: ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800'],
        agentId: agent2.id,
        createdAt: randomDate(1),
      },
    }),
    prisma.property.create({
      data: {
        title: 'Premium Plot in Electronic City',
        description: 'Corner plot in gated layout, close to IT corridor.',
        location: 'Electronic City, Bangalore',
        price: 12000000,
        bhk: 0,
        propertyType: PropertyType.PLOT,
        listingType: ListingType.SALE,
        areaSqft: 2400,
        images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800'],
        agentId: agent2.id,
        createdAt: randomDate(1),
      },
    }),
  ]);

  // Generate enquiries spread over 6 months
  const enquiryNames = [
    { name: 'Amit Kumar', email: 'seeker@example.com', phone: '+91-9876543210', seekerId: seeker.id },
    { name: 'Sneha Reddy', email: 'sneha@example.com', phone: '+91-9876543211', seekerId: null },
    { name: 'Vikram Singh', email: 'vikram@example.com', phone: '+91-9876543212', seekerId: null },
    { name: 'Pooja Mehta', email: 'pooja@example.com', phone: '+91-9876543213', seekerId: null },
    { name: 'Rajesh Gupta', email: 'rajesh@example.com', phone: '+91-9876543214', seekerId: null },
    { name: 'Ananya Das', email: 'ananya@example.com', phone: '+91-9876543215', seekerId: null },
    { name: 'Karthik Nair', email: 'karthik@example.com', phone: '+91-9876543216', seekerId: null },
    { name: 'Meera Joshi', email: 'meera@example.com', phone: '+91-9876543217', seekerId: null },
    { name: 'Suresh Iyer', email: 'suresh@example.com', phone: '+91-9876543218', seekerId: null },
    { name: 'Divya Sharma', email: 'divya@example.com', phone: '+91-9876543219', seekerId: null },
  ];

  const messages = [
    'I am interested in this property. Can I schedule a visit this weekend?',
    'What is the possession date? Are there any maintenance charges?',
    'Is the price negotiable? I would like to visit next week.',
    'Can you share more photos and the floor plan?',
    'Is this available for immediate possession?',
    'What are the nearby schools and hospitals?',
    'Can I get a home loan for this property?',
    'Is parking included in the price?',
    'What is the monthly maintenance cost?',
    'Can you arrange a virtual tour?',
  ];

  // Create 35-45 enquiries spread across properties and months
  const enquiryData: Array<{
    propertyId: string;
    name: string;
    email: string;
    phone: string;
    message: string;
    seekerId: string | null;
    createdAt: Date;
  }> = [];

  for (const property of properties) {
    // Each property gets 2-6 enquiries
    const numEnquiries = 2 + Math.floor(Math.random() * 5);
    for (let i = 0; i < numEnquiries; i++) {
      const person = enquiryNames[Math.floor(Math.random() * enquiryNames.length)];
      enquiryData.push({
        propertyId: property.id,
        name: person.name,
        email: person.email,
        phone: person.phone,
        message: messages[Math.floor(Math.random() * messages.length)],
        seekerId: person.seekerId,
        createdAt: randomDate(6),
      });
    }
  }

  await prisma.enquiry.createMany({ data: enquiryData });

  // Create property views - 150-250 views spread across properties and months
  const viewData: Array<{
    propertyId: string;
    ipHash: string;
    createdAt: Date;
  }> = [];

  for (const property of properties) {
    // Each property gets 10-30 views
    const numViews = 10 + Math.floor(Math.random() * 21);
    for (let i = 0; i < numViews; i++) {
      viewData.push({
        propertyId: property.id,
        ipHash: `hash_${Math.random().toString(36).slice(2, 10)}`,
        createdAt: randomDate(6),
      });
    }
  }

  await prisma.propertyView.createMany({ data: viewData });

  const totalEnquiries = enquiryData.length;
  const totalViews = viewData.length;

  console.log('Seed completed successfully!');
  console.log(`Created ${properties.length} properties, ${totalEnquiries} enquiries, ${totalViews} views`);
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
