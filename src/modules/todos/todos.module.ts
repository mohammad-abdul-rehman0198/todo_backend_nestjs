import { Module } from '@nestjs/common';

import { TodosService } from '@/modules/todos/todos.service';
import { TodosController } from '@/modules/todos/todos.controller';
import { SupabaseService } from '@/database/supabase/supabase.service';
import { databaseProvider } from '@/database/supabase/supabase.provider';

@Module({
  controllers: [TodosController],
  providers: [TodosService, SupabaseService, databaseProvider],
})
export class TodosModule {}
