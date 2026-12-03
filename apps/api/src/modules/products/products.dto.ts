import { Transform, Type } from 'class-transformer';
import { IsEnum, IsInt, IsIn, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export enum ConditionDto { NEW = 'NEW', USED = 'USED' }

export class ListProductsDto {
  @IsOptional() @IsString() @MaxLength(80) query?: string;
  @IsOptional() @IsString() @MaxLength(60) category?: string;
  @IsOptional() @IsEnum(ConditionDto) condition?: ConditionDto;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) min?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) max?: number;
  @IsOptional() @IsIn(['pert', 'price_asc', 'price_desc', 'recent']) sort?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(48) limit?: number;
}

export class CreateProductDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString() @MinLength(3, { message: 'Le titre est trop court.' }) @MaxLength(120) title: string;

  @IsString() @MinLength(10, { message: 'Décrivez le produit en quelques mots de plus.' }) @MaxLength(5000) description: string;

  @Type(() => Number) @IsInt() @Min(0) @Max(1_000_000_000) price: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(1_000_000_000) oldPrice?: number;
  @IsString() categoryId: string;
  @IsOptional() @IsEnum(ConditionDto) condition?: ConditionDto;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(9999) stock?: number;
  @IsOptional() @IsString() @MaxLength(120) delivery?: string;
  @IsOptional() @IsIn(['DRAFT', 'ONLINE']) status?: 'DRAFT' | 'ONLINE';
}

export class UpdateProductDto {
  @IsOptional() @IsString() @MinLength(3) @MaxLength(120) title?: string;
  @IsOptional() @IsString() @MinLength(10) @MaxLength(5000) description?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(1_000_000_000) price?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(1_000_000_000) oldPrice?: number;
  @IsOptional() @IsString() categoryId?: string;
  @IsOptional() @IsEnum(ConditionDto) condition?: ConditionDto;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(9999) stock?: number;
  @IsOptional() @IsString() @MaxLength(120) delivery?: string;
  @IsOptional() @IsIn(['DRAFT', 'ONLINE']) status?: 'DRAFT' | 'ONLINE';
}

export class ReviewDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(5) rating: number;
  @IsOptional() @IsString() @MaxLength(1000) comment?: string;
}
