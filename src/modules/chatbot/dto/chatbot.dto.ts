import { IsNotEmpty, IsString } from 'class-validator';

export class ChatbotDto {
  @IsString()
  @IsNotEmpty()
  message!: string;
}
