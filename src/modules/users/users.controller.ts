import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Req,
  Res,
  HttpCode,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

import { AuthGuard } from '@/common/guards/auth.guard';
import { LoginDto } from '@/modules/users/dto/login.dto';
import { SignupDto } from '@/modules/users/dto/signup.dto';
import { UsersService } from '@/modules/users/users.service';
import { NOTIFY_MESSAGES } from '@/common/constants/notifyMessages';
import { ResetPasswordDto } from '@/modules/users/dto/resePassword.dto';
import { UpdateProfileDto } from '@/modules/users/dto/updateProfile.dto';
import { SentResetEmailDto } from '@/modules/users/dto/sentResetEmail.dto';

@Controller('users')
@ApiTags('Users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('get-user')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get the current user' })
  @UseGuards(AuthGuard)
  getUser(@Req() req: Request, @Res() res: Response) {
    try {
      const user = this.usersService.getUser(req);
      return res.status(200).json({ success: true, user });
    } catch (err: any) {
      return res.json({
        success: false,
        message: (err as Error).message || NOTIFY_MESSAGES.SERVER_ERROR,
      });
    }
  }

  @Post('login')
  @ApiOperation({ summary: 'Login a user' })
  @HttpCode(200)
  async login(@Res() res: Response, @Body() loginDto: LoginDto) {
    try {
      const { user, session } = await this.usersService.login(loginDto);

      res.cookie('sb-access-token', session?.access_token, {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        path: '/',
      });
      res.cookie('sb-refresh-token', session?.refresh_token, {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        path: '/',
      });

      return res.json({
        success: true,
        user,
        message: NOTIFY_MESSAGES.LOGIN_SUCCESSFUL,
      });
    } catch (err: any) {
      return res.json({
        success: false,
        message: (err as Error).message || NOTIFY_MESSAGES.SERVER_ERROR,
      });
    }
  }

  @Post('logout')
  @ApiBearerAuth('JWT-auth')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Logout a user' })
  async logout(@Req() req: Request, @Res() res: Response) {
    try {
      await this.usersService.logout();

      res.clearCookie('sb-access-token');
      res.clearCookie('sb-refresh-token');

      return res
        .status(200)
        .json({ success: true, message: NOTIFY_MESSAGES.LOGOUT_SUCCESSFUL });
    } catch {
      return res.json({
        success: false,
        message: NOTIFY_MESSAGES.SERVER_ERROR,
      });
    }
  }

  @Post('signup')
  @ApiOperation({ summary: 'Signup a user' })
  async signup(
    @Req() req: Request,
    @Res() res: Response,
    @Body() signupDto: SignupDto,
  ) {
    try {
      const { user } = await this.usersService.signup(signupDto);

      return res.status(201).json({
        success: true,
        user,
        message: NOTIFY_MESSAGES.SIGNUP_SUCCESSFUL,
      });
    } catch {
      return res.json({
        success: false,
        message: NOTIFY_MESSAGES.SERVER_ERROR,
      });
    }
  }

  @Post('send-reset-password-email')
  @ApiOperation({ summary: 'Send a reset password email' })
  async sendResetPasswordEmail(
    @Req() req: Request,
    @Res() res: Response,
    @Body() sentResetEmailDto: SentResetEmailDto,
  ) {
    try {
      const result =
        await this.usersService.sendResetPasswordEmail(sentResetEmailDto);
      return res.status(200).json({ success: true, message: result.message });
    } catch {
      return res.json({
        success: false,
        message: NOTIFY_MESSAGES.SERVER_ERROR,
      });
    }
  }

  @Post('reset-password')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Reset a user password' })
  @UseGuards(AuthGuard)
  async resetPassword(
    @Req() req: Request,
    @Res() res: Response,
    @Body() resetPasswordDto: ResetPasswordDto,
  ) {
    try {
      const result = await this.usersService.resetPassword(
        req,
        resetPasswordDto,
      );
      return res.status(200).json({ success: true, message: result.message });
    } catch {
      return res.json({
        success: false,
        message: NOTIFY_MESSAGES.SERVER_ERROR,
      });
    }
  }

  @Patch('update-profile')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Update a user profile' })
  @UseGuards(AuthGuard)
  async updateProfile(
    @Req() req: Request,
    @Res() res: Response,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    try {
      const result = await this.usersService.updateProfile(
        updateProfileDto,
        req,
      );
      return res
        .status(200)
        .json({ success: true, user: result.user, message: result.message });
    } catch {
      return res.json({
        success: false,
        message: NOTIFY_MESSAGES.SERVER_ERROR,
      });
    }
  }
}
