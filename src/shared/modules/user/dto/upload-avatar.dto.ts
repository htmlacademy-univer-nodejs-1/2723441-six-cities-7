import { Matches } from 'class-validator';
import { CreateUserValidationMessage } from './create-user.messages.js';

export class UploadAvatarDto {
  @Matches(/\.(png|jpg|jpeg)$/i, { message: CreateUserValidationMessage.avatarPath.invalidFormat })
  public avatarPath!: string;
}
