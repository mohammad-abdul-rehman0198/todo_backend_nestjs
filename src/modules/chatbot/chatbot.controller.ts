import { Controller, Post, Body } from '@nestjs/common';

import { ChatbotDto } from '@/modules/chatbot/dto/chatbot.dto';
import { ChatbotService } from '@/modules/chatbot/chatbot.service';
import { NOTIFY_MESSAGES } from '@/common/constants/notifyMessages';

@Controller('chatbot')
export class ChatbotController {
  constructor(private readonly chatbotService: ChatbotService) {}

  @Post()
  async ask(@Body() dto: ChatbotDto) {
    try {
      const answer = await this.chatbotService.ask(dto);
      return { success: true, answer };
    } catch {
      return { success: false, message: NOTIFY_MESSAGES.SERVER_ERROR };
    }
  }
}
