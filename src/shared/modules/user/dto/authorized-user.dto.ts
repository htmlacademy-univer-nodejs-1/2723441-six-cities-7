import {Token} from '../../../types/index.js';
import {IsEmail, IsJWT} from 'class-validator';
import {CreateUserValidationMessage} from './create-user.messages.js';

export class AuthorizedUserDto {
  @IsEmail({}, { message: CreateUserValidationMessage.email.invalidFormat })
  public email!: string;

  @IsJWT({ message: CreateUserValidationMessage.jwt.invalidFormat })
  public token!: Token;
}
