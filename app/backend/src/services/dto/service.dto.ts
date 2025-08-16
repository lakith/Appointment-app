import { IsString, IsOptional, IsBoolean, IsUUID, IsArray, IsNumber } from 'class-validator';

export class CreateServiceDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsUUID()
  departmentId: string;

  @IsNumber()
  @IsOptional()
  estimatedDuration?: number; // in minutes

  @IsArray()
  @IsOptional()
  requirements?: string[];

  @IsBoolean()
  @IsOptional()
  isActive?: boolean = true;
}

export class UpdateServiceDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsUUID()
  @IsOptional()
  departmentId?: string;

  @IsNumber()
  @IsOptional()
  estimatedDuration?: number;

  @IsArray()
  @IsOptional()
  requirements?: string[];

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
