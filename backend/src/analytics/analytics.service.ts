import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats(agentId: string) {
    const [
      totalProperties,
      totalEnquiries,
      totalViews,
      properties,
    ] = await Promise.all([
      this.prisma.property.count({ where: { agentId } }),
      this.prisma.enquiry.count({
        where: { property: { agentId } },
      }),
      this.prisma.propertyView.count({
        where: { property: { agentId } },
      }),
      this.prisma.property.findMany({
        where: { agentId },
        select: { price: true, listingType: true },
      }),
    ]);

    const saleProperties = properties.filter((p) => p.listingType === 'SALE');
    const rentProperties = properties.filter((p) => p.listingType === 'RENT');
    const avgSalePrice =
      saleProperties.length > 0
        ? Math.round(
            saleProperties.reduce((sum, p) => sum + p.price, 0) /
              saleProperties.length,
          )
        : 0;
    const avgRentPrice =
      rentProperties.length > 0
        ? Math.round(
            rentProperties.reduce((sum, p) => sum + p.price, 0) /
              rentProperties.length,
          )
        : 0;

    const conversionRate =
      totalViews > 0
        ? parseFloat(((totalEnquiries / totalViews) * 100).toFixed(1))
        : 0;

    return {
      totalProperties,
      totalEnquiries,
      totalViews,
      avgSalePrice,
      avgRentPrice,
      conversionRate,
    };
  }

  async getEnquiriesTrend(agentId: string) {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const enquiries = await this.prisma.enquiry.findMany({
      where: {
        property: { agentId },
        createdAt: { gte: sixMonthsAgo },
      },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    const monthly = this.groupByMonth(
      enquiries.map((e) => e.createdAt),
    );
    return monthly;
  }

  async getViewsTrend(agentId: string) {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const views = await this.prisma.propertyView.findMany({
      where: {
        property: { agentId },
        createdAt: { gte: sixMonthsAgo },
      },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    return this.groupByMonth(views.map((v) => v.createdAt));
  }

  async getPropertyTypeDistribution(agentId: string) {
    const properties = await this.prisma.property.groupBy({
      by: ['propertyType'],
      where: { agentId },
      _count: { id: true },
    });

    return properties.map((p) => ({
      type: p.propertyType,
      count: p._count.id,
    }));
  }

  async getListingTypeDistribution(agentId: string) {
    const properties = await this.prisma.property.groupBy({
      by: ['listingType'],
      where: { agentId },
      _count: { id: true },
    });

    return properties.map((p) => ({
      type: p.listingType,
      count: p._count.id,
    }));
  }

  async getPriceByLocation(agentId: string) {
    const properties = await this.prisma.property.findMany({
      where: { agentId },
      select: { location: true, price: true, listingType: true },
    });

    const locationMap: Record<
      string,
      { totalPrice: number; count: number }
    > = {};

    for (const p of properties) {
      // Only include sale properties for meaningful price comparison
      if (p.listingType !== 'SALE') continue;
      const loc = p.location.split(',')[0].trim();
      if (!locationMap[loc]) locationMap[loc] = { totalPrice: 0, count: 0 };
      locationMap[loc].totalPrice += p.price;
      locationMap[loc].count += 1;
    }

    return Object.entries(locationMap).map(([location, data]) => ({
      location,
      avgPrice: Math.round(data.totalPrice / data.count),
    }));
  }

  async getBhkDistribution(agentId: string) {
    const properties = await this.prisma.property.groupBy({
      by: ['bhk'],
      where: { agentId },
      _count: { id: true },
      orderBy: { bhk: 'asc' },
    });

    return properties.map((p) => ({
      bhk: p.bhk,
      count: p._count.id,
    }));
  }

  async getTopPropertiesByEnquiries(agentId: string) {
    const properties = await this.prisma.property.findMany({
      where: { agentId },
      select: {
        id: true,
        title: true,
        location: true,
        _count: { select: { enquiries: true, views: true } },
      },
      orderBy: { enquiries: { _count: 'desc' } },
      take: 6,
    });

    return properties.map((p) => ({
      title: p.title.length > 30 ? p.title.slice(0, 30) + '...' : p.title,
      enquiries: p._count.enquiries,
      views: p._count.views,
    }));
  }

  async getEnquiriesVsViewsPerProperty(agentId: string) {
    const properties = await this.prisma.property.findMany({
      where: { agentId },
      select: {
        title: true,
        _count: { select: { enquiries: true, views: true } },
      },
    });

    return properties.map((p) => ({
      title: p.title.length > 25 ? p.title.slice(0, 25) + '...' : p.title,
      enquiries: p._count.enquiries,
      views: p._count.views,
    }));
  }

  async getFullDashboard(agentId: string) {
    const [
      stats,
      enquiriesTrend,
      viewsTrend,
      propertyTypes,
      listingTypes,
      priceByLocation,
      bhkDistribution,
      topProperties,
      enquiriesVsViews,
    ] = await Promise.all([
      this.getDashboardStats(agentId),
      this.getEnquiriesTrend(agentId),
      this.getViewsTrend(agentId),
      this.getPropertyTypeDistribution(agentId),
      this.getListingTypeDistribution(agentId),
      this.getPriceByLocation(agentId),
      this.getBhkDistribution(agentId),
      this.getTopPropertiesByEnquiries(agentId),
      this.getEnquiriesVsViewsPerProperty(agentId),
    ]);

    return {
      stats,
      enquiriesTrend,
      viewsTrend,
      propertyTypes,
      listingTypes,
      priceByLocation,
      bhkDistribution,
      topProperties,
      enquiriesVsViews,
    };
  }

  private groupByMonth(dates: Date[]) {
    const months: Record<string, number> = {};

    // Ensure last 6 months exist
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      months[key] = 0;
    }

    for (const date of dates) {
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (key in months) {
        months[key]++;
      }
    }

    return Object.entries(months).map(([month, count]) => ({
      month,
      count,
    }));
  }
}
