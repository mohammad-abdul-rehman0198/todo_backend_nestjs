import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
export class ChatbotDto {
  @ApiProperty({ description: 'The message to ask the chatbot' })
  @IsString()
  @IsNotEmpty()
  message!: string;
}
