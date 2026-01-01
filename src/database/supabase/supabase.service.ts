import { REQUEST } from '@nestjs/core';
import type { Request } from 'express';
import { Injectable, Scope, Inject } from '@nestjs/common';
import { SupabaseClient, createClient } from '@supabase/supabase-js';

import { SupabaseCookies } from '@/common/interfaces/supabaseCookies.interface';

@Injectable({ scope: Scope.REQUEST })
export class SupabaseService {
  public supabase: SupabaseClient;

  constructor(@Inject(REQUEST) private readonly request: Request) {
    const url = process.env.SUPABASE_URL!;
    const key = process.env.SUPABASE_ANON_KEY!;

    this.supabase = createClient(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    });

    const cookies = (this.request.cookies ?? {}) as SupabaseCookies;
    const accessToken = cookies['sb-access-token'];
    const refreshToken = cookies['sb-refresh-token'];

    if (accessToken && refreshToken) {
      void this.supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
    }
  }

  async getUserId() {
    const cookies = (this.request.cookies ?? {}) as SupabaseCookies;
    const accessToken = cookies['sb-access-token'];

    const {
      data: { user },
    } = await this.supabase.auth.getUser(accessToken ?? '');

    return user?.id;
  }
}
