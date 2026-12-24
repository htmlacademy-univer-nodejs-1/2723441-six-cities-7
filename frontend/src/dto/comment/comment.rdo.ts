import { UserRdo } from '../user/user.rdo.js';

export class CommentRdo {
  public id!: string;

  public text!: string;

  public publishDate!: string;

  public author!: UserRdo;

  public rating!: number;
}
