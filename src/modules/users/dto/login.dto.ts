import { PartialType } from '@nestjs/mapped-types';
import { SignupDto } from '@/modules/users/dto/signup.dto';

export class LoginDto extends PartialType(SignupDto) {}
