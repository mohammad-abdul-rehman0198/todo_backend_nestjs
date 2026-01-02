import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { AuthGuard } from '@/common/guards/auth.guard';
import { ChatbotDto } from '@/modules/chatbot/dto/chatbot.dto';
import { ChatbotService } from '@/modules/chatbot/chatbot.service';
import { NOTIFY_MESSAGES } from '@/common/constants/notifyMessages';

@Controller('chatbot')
@ApiTags('Chatbot')
@ApiBearerAuth('JWT-auth')
@UseGuards(AuthGuard)
export class ChatbotController {
  constructor(private readonly chatbotService: ChatbotService) {}

  @Post()
  async ask(@Body() dto: ChatbotDto, @Req() req: Request) {
    try {
      const answer = await this.chatbotService.ask(dto, req);
      return { success: true, answer };
    } catch {
      return { success: false, message: NOTIFY_MESSAGES.SERVER_ERROR };
    }
  }
}
