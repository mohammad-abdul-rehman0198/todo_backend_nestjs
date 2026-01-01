import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AppService } from '@/app.service';
import { AppController } from '@/app.controller';
import { TodosModule } from '@/modules/todos/todos.module';
import { UsersModule } from '@/modules/users/users.module';
import { ChatbotModule } from '@/modules/chatbot/chatbot.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
    TodosModule,
    UsersModule,
    ChatbotModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
