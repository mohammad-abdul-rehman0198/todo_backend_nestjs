import { Module } from '@nestjs/common';

import { ChatbotService } from '@/modules/chatbot/chatbot.service';
import { SupabaseService } from '@/database/supabase/supabase.service';
import { ChatbotController } from '@/modules/chatbot/chatbot.controller';
import { databaseProvider } from '@/database/supabase/supabase.provider';

@Module({
  controllers: [ChatbotController],
  providers: [ChatbotService, SupabaseService, databaseProvider],
})
export class ChatbotModule {}
