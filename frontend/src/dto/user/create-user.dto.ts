import { UserType } from '../types';

export class CreateUserDto {
  public name!: string;

  public email!: string;

  public password!: string;

  public type!: UserType;
}
