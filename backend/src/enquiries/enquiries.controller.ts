import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Role } from '@prisma/client';
import { EnquiriesService } from './enquiries.service';
import { CreateEnquiryDto } from './dto/create-enquiry.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { OptionalJwtAuthGuard } from '../common/guards/optional-jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Enquiries')
@Controller()
export class EnquiriesController {
  constructor(private enquiriesService: EnquiriesService) {}

  @Post('properties/:id/enquiries')
  @UseGuards(OptionalJwtAuthGuard)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: 'Submit an enquiry for a property' })
  create(
    @Param('id') propertyId: string,
    @Body() dto: CreateEnquiryDto,
    @CurrentUser() user: any,
  ) {
    const seekerId =
      user && user.role === Role.SEEKER ? user.id : undefined;
    return this.enquiriesService.create(propertyId, dto, seekerId);
  }

  @Get('enquiries')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.AGENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get enquiries on agent's properties" })
  @ApiQuery({ name: 'propertyId', required: false })
  findByAgent(
    @CurrentUser() user: any,
    @Query('propertyId') propertyId?: string,
  ) {
    return this.enquiriesService.findByAgent(user.id, propertyId);
  }
}
