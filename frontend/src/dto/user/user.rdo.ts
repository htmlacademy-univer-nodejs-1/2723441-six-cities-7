import { UserType } from '../types';
import { OfferRdo } from '../offer/offer.rdo.js';

export class UserRdo {
  public id!: string;

  public email!: string;

  public name!: string;

  public avatarPath!: string;

  public type!: UserType;

  public favouriteOffers!: OfferRdo[];
}
