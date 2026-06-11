import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsEnum,
  IsOptional,
  IsArray,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PropertyType, ListingType } from '@prisma/client';
import { Type } from 'class-transformer';

export class CreatePropertyDto {
  @ApiProperty({ example: 'Modern 2BHK in Bandra' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Spacious apartment with sea view' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 'Bandra, Mumbai' })
  @IsString()
  @IsNotEmpty()
  location: string;

  @ApiProperty({ example: 15000000 })
  @IsInt()
  @Min(0)
  @Type(() => Number)
  price: number;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(0)
  @Type(() => Number)
  bhk: number;

  @ApiProperty({ enum: PropertyType, example: PropertyType.APARTMENT })
  @IsEnum(PropertyType)
  propertyType: PropertyType;

  @ApiProperty({ enum: ListingType, example: ListingType.SALE })
  @IsEnum(ListingType)
  listingType: ListingType;

  @ApiPropertyOptional({ example: 1100 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  areaSqft?: number;

  @ApiProperty({ example: ['https://example.com/image1.jpg'], type: [String] })
  @IsArray()
  @IsString({ each: true })
  images: string[];
}
