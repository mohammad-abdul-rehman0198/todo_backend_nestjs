import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';

import { SupabaseService } from '@/database/supabase/supabase.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly supabaseService: SupabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const accessToken = request.cookies?.['sb-access-token'];
    const refreshToken = request.cookies?.['sb-refresh-token'];

    if (!accessToken || !refreshToken) {
      throw new UnauthorizedException('Missing session cookies');
    }

    const supabase = this.supabaseService.supabase;
    const { data, error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });

    if (error || !data.session) {
      throw new UnauthorizedException('Invalid session');
    }
    console.log(data.session.user);
    request.user = data.session.user;

    return true;
  }
}
