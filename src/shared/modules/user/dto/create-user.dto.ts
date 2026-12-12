import { UserType, UserTypes } from '../../../types/index.js';
import {IsEmail, IsIn, IsOptional, Matches, MaxLength, MinLength} from 'class-validator';
import { CreateUserValidationMessage } from './create-user.messages.js';

export class CreateUserDto {
  @MinLength(1, { message: CreateUserValidationMessage.name.minLength })
  @MaxLength(15, { message: CreateUserValidationMessage.name.maxLength })
  public name!: string;

  @IsEmail({}, { message: CreateUserValidationMessage.email.invalidFormat })
  public email!: string;

  @IsOptional()
  @Matches(/\.(png|jpg|jpeg)$/i, {})
  public avatarPath?: string;

  @MinLength(6, { message: CreateUserValidationMessage.password.minLength })
  @MaxLength(12, { message: CreateUserValidationMessage.password.maxLength })
  public password!: string;

  @IsIn(UserTypes, { message: CreateUserValidationMessage.type.invalidFormat })
  public type!: UserType;
}
