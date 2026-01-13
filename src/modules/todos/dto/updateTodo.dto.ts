import { IsNotEmpty, IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateTodoDto {
  @ApiProperty({ description: 'The task name' })
  @IsString()
  @IsNotEmpty()
  taskName!: string;

  @ApiPropertyOptional({ description: 'The task description' })
  @IsOptional()
  @IsString()
  description?: string;
}
