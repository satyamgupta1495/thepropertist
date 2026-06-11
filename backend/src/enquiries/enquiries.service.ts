import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEnquiryDto } from './dto/create-enquiry.dto';

@Injectable()
export class EnquiriesService {
  constructor(private prisma: PrismaService) {}

  async create(propertyId: string, dto: CreateEnquiryDto, seekerId?: string) {
    const property = await this.prisma.property.findUnique({
      where: { id: propertyId },
    });
    if (!property) {
      throw new NotFoundException('Property not found');
    }

    return this.prisma.enquiry.create({
      data: {
        ...dto,
        propertyId,
        seekerId: seekerId || null,
      },
    });
  }

  async findByAgent(agentId: string, propertyId?: string) {
    const where: any = {
      property: { agentId },
    };
    if (propertyId) {
      where.propertyId = propertyId;
    }

    return this.prisma.enquiry.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        property: {
          select: { id: true, title: true },
        },
        seeker: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }
}
