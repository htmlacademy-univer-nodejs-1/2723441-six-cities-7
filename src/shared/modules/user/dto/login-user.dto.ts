import { IsEmail, MaxLength, MinLength } from 'class-validator';
import { CreateUserValidationMessage } from './create-user.messages.js';

export class LoginUserDto {
  @IsEmail({}, { message: CreateUserValidationMessage.email.invalidFormat })
  public email!: string;

  @MinLength(6, { message: CreateUserValidationMessage.password.minLength })
  @MaxLength(12, { message: CreateUserValidationMessage.password.maxLength })
  public password!: string;
}
