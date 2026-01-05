import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  InternalServerErrorException,
  Inject,
} from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { Request } from 'express';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import { users } from '@/database/schema/users';
import { LoginDto } from '@/modules/users/dto/login.dto';
import { SignupDto } from '@/modules/users/dto/signup.dto';
import { NOTIFY_MESSAGES } from '@/common/constants/notifyMessages';
import { SupabaseService } from '@/database/supabase/supabase.service';
import { ResetPasswordDto } from '@/modules/users/dto/resePassword.dto';
import { UpdateProfileDto } from '@/modules/users/dto/updateProfile.dto';
import { SentResetEmailDto } from '@/modules/users/dto/sentResetEmail.dto';
import { SupabaseCookies } from '@/common/interfaces/supabaseCookies.interface';

@Injectable()
export class UsersService {
  constructor(
    private readonly supabaseService: SupabaseService,
    @Inject('DB')
    private readonly db: PostgresJsDatabase<Record<string, never>>,
  ) {}

  getUser(req: Request) {
    try {
      const user = (req as any)?.user;
      if (!user) throw new UnauthorizedException(NOTIFY_MESSAGES.UNAUTHORIZED);

      return {
        id: user.id,
        name: user.user_metadata?.name || '',
        email: user.email || '',
        imageUrl: user.user_metadata?.imageUrl || '',
      };
    } catch {
      throw new InternalServerErrorException(NOTIFY_MESSAGES.SERVER_ERROR);
    }
  }

  async login(dto: LoginDto) {
    const { email, password } = dto;
    if (!email || !password) {
      throw new BadRequestException(NOTIFY_MESSAGES.ALL_FIELDS_REQUIRED);
    }

    const supabase = this.supabaseService.supabase;
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user)
      throw new UnauthorizedException(
        error?.message || NOTIFY_MESSAGES.UNAUTHORIZED,
      );

    return {
      success: true,
      user: data.user,
      session: data.session,
      message: NOTIFY_MESSAGES.LOGIN_SUCCESSFUL,
    };
  }

  async logout() {
    const supabase = this.supabaseService.supabase;
    const { error } = await supabase.auth.signOut();
    if (error) throw new UnauthorizedException(error.message);
    return {
      success: true,
      message: NOTIFY_MESSAGES.LOGOUT_SUCCESSFUL,
    };
  }

  async signup(dto: SignupDto) {
    const { email, password, confirmPassword, name } = dto;

    if (!email || !password || !confirmPassword || !name) {
      throw new BadRequestException(NOTIFY_MESSAGES.ALL_FIELDS_REQUIRED);
    }

    if (password !== confirmPassword) {
      throw new BadRequestException(NOTIFY_MESSAGES.PASSWORD_DO_NOT_MATCH);
    }

    const existing = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email));
    if (existing.length > 0)
      throw new BadRequestException(NOTIFY_MESSAGES.EMAIL_ALREADY_EXISTS);

    const supabase = this.supabaseService.supabase;
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name, imageUrl: '' } },
    });

    if (error || !data.user)
      throw new UnauthorizedException(
        error?.message || NOTIFY_MESSAGES.SIGNUP_FAILED,
      );

    await this.db.insert(users).values({
      id: data.user.id,
      name,
      email,
      imageUrl: '',
      createdBy: data.user.id,
      createdAt: new Date(),
      updatedBy: null,
      updatedAt: null,
      deletedBy: null,
      deletedAt: null,
    });

    return {
      success: true,
      user: data.user,
      message: NOTIFY_MESSAGES.SIGNUP_SUCCESSFUL,
    };
  }

  async sendResetPasswordEmail(dto: SentResetEmailDto) {
    const { email } = dto;
    if (!email)
      throw new BadRequestException(NOTIFY_MESSAGES.ALL_FIELDS_REQUIRED);

    const supabase = this.supabaseService.supabase;
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.CLIENT_URL}/auth/resetPassword`,
    });

    if (error)
      throw new BadRequestException(
        error.message || NOTIFY_MESSAGES.PASSWORD_RESET_EMAIL_NOT_SENT,
      );

    return {
      success: true,
      message: NOTIFY_MESSAGES.PASSWORD_RESET_EMAIL_SENT,
    };
  }

  async resetPassword(req: Request, dto: ResetPasswordDto) {
    const { password, confirmPassword } = dto;

    if (!password || !confirmPassword || password !== confirmPassword) {
      throw new BadRequestException(NOTIFY_MESSAGES.ALL_FIELDS_REQUIRED);
    }

    const supabase = this.supabaseService.supabase;

    const accessToken =
      (req.cookies as SupabaseCookies)['sb-access-token'] ?? '';
    const refreshToken =
      (req.cookies as SupabaseCookies)['sb-refresh-token'] ?? '';

    const { error: sessionError } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    if (sessionError)
      throw new UnauthorizedException(NOTIFY_MESSAGES.UNAUTHORIZED);

    const { error } = await supabase.auth.updateUser({ password });
    if (error)
      throw new BadRequestException(
        error.message || NOTIFY_MESSAGES.PASSWORD_RESET_FAILED,
      );

    return {
      success: true,
      message: NOTIFY_MESSAGES.PASSWORD_RESET_SUCCESS,
    };
  }

  async updateProfile(dto: UpdateProfileDto, req: Request) {
    const { name, imageUrl } = dto;

    const userId = (req as any)?.user?.id;

    if (!name || !userId)
      throw new BadRequestException(NOTIFY_MESSAGES.ALL_FIELDS_REQUIRED);

    const supabase = this.supabaseService.supabase;
    const { data, error } = await supabase.auth.updateUser({
      data: { name, imageUrl: imageUrl ?? '' },
    });

    if (error)
      throw new BadRequestException(
        error.message || NOTIFY_MESSAGES.PROFILE_UPDATE_FAILED,
      );

    await this.db
      .update(users)
      .set({
        name,
        imageUrl,
        updatedAt: new Date(),
        updatedBy: userId,
      })
      .where(eq(users.id, userId as string));

    return {
      success: true,
      user: {
        id: userId,
        name,
        imageUrl,
        email: data.user?.email,
      },
      message: NOTIFY_MESSAGES.PROFILE_UPDATED_SUCCESS,
    };
  }
}
