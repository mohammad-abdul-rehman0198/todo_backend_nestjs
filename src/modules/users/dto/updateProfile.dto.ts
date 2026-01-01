import { PartialType } from '@nestjs/mapped-types';
import { SignupDto } from '@/modules/users/dto/signup.dto';
import { IsNotEmpty, IsString } from 'class-validator';

export class UpdateProfileDto extends PartialType(SignupDto) {
  @IsString()
  @IsNotEmpty()
  imageUrl!: string;
}
