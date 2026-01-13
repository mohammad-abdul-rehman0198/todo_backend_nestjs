import { Module } from '@nestjs/common';

import { UsersService } from '@/modules/users/users.service';
import { UsersController } from '@/modules/users/users.controller';
import { SupabaseService } from '@/database/supabase/supabase.service';
import { databaseProvider } from '@/database/supabase/supabase.provider';

@Module({
  controllers: [UsersController],
  providers: [UsersService, SupabaseService, databaseProvider],
})
export class UsersModule {}
