import {
  IsString,
  IsOptional,
  IsBoolean,
  IsNotEmpty,
  IsDate,
} from 'class-validator';

export class CreateTodoDto {
  @IsOptional()
  @IsString()
  id?: string;

  @IsString()
  @IsNotEmpty()
  taskName!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsBoolean()
  status!: boolean;

  @IsDate()
  createdAt!: Date;

  @IsOptional()
  @IsDate()
  updatedAt?: Date;

  @IsOptional()
  @IsDate()
  deletedAt?: Date;

  @IsString()
  createdBy!: string;

  @IsOptional()
  @IsString()
  updatedBy?: string;

  @IsOptional()
  @IsString()
  deletedBy?: string;

  @IsString()
  userId!: string;
}
