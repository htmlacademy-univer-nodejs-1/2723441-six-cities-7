import {IsMongoId, MaxLength, MinLength} from 'class-validator';
import {CreateCommentValidationMessage} from './create-comment.messages.js';

export class CreateCommentDto {
  @MinLength(5, { message: CreateCommentValidationMessage.text.minLength })
  @MaxLength(1024, { message: CreateCommentValidationMessage.text.maxLength })
  public text!: string;

  @IsMongoId({ message: CreateCommentValidationMessage.offerId.invalidId })
  public offerId!: string;

  @IsMongoId({ message: CreateCommentValidationMessage.userId.invalidId })
  public userId!: string;
}
