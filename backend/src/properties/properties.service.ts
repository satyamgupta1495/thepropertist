import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { QueryPropertyDto } from './dto/query-property.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class PropertiesService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryPropertyDto) {
    const {
      location,
      bhk,
      minPrice,
      maxPrice,
      listingType,
      propertyType,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      order = 'desc',
    } = query;

    const where: Prisma.PropertyWhereInput = {};

    if (location) {
      where.location = { contains: location, mode: 'insensitive' };
    }
    if (bhk !== undefined) {
      where.bhk = bhk;
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) where.price.gte = minPrice;
      if (maxPrice !== undefined) where.price.lte = maxPrice;
    }
    if (listingType) {
      where.listingType = listingType;
    }
    if (propertyType) {
      where.propertyType = propertyType;
    }

    const [data, total] = await Promise.all([
      this.prisma.property.findMany({
        where,
        orderBy: { [sortBy]: order },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          agent: {
            select: { id: true, name: true, email: true },
          },
        },
      }),
      this.prisma.property.count({ where }),
    ]);

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findMine(agentId: string) {
    return this.prisma.property.findMany({
      where: { agentId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { enquiries: true } },
      },
    });
  }

  async findOne(id: string) {
    const property = await this.prisma.property.findUnique({
      where: { id },
      include: {
        agent: {
          select: { id: true, name: true, email: true },
        },
      },
    });
    if (!property) {
      throw new NotFoundException('Property not found');
    }
    return property;
  }

  async recordView(propertyId: string, ipHash?: string) {
    const property = await this.prisma.property.findUnique({
      where: { id: propertyId },
    });
    if (!property) {
      throw new NotFoundException('Property not found');
    }
    await this.prisma.propertyView.create({
      data: { propertyId, ipHash },
    });
  }

  async create(agentId: string, dto: CreatePropertyDto) {
    return this.prisma.property.create({
      data: {
        ...dto,
        agentId,
      },
    });
  }

  async update(id: string, agentId: string, dto: UpdatePropertyDto) {
    const property = await this.prisma.property.findUnique({
      where: { id },
    });
    if (!property) {
      throw new NotFoundException('Property not found');
    }
    if (property.agentId !== agentId) {
      throw new ForbiddenException('You can only edit your own properties');
    }
    return this.prisma.property.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string, agentId: string) {
    const property = await this.prisma.property.findUnique({
      where: { id },
    });
    if (!property) {
      throw new NotFoundException('Property not found');
    }
    if (property.agentId !== agentId) {
      throw new ForbiddenException('You can only delete your own properties');
    }
    await this.prisma.property.delete({ where: { id } });
    return { message: 'Property deleted successfully' };
  }
}
