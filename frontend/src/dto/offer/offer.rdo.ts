import { AccommodationType, Amenity, City, Coordinates } from '../types';
import {UserRdo} from '../user/user.rdo.js';

export class OfferRdo {
  public id!: string;

  public title!: string;

  public city!: City;

  public preview!: string;

  public isPremium!: boolean;

  public accommodationType!: AccommodationType;

  public rentalCost!: number;

  public isFavourite!: boolean;

  public publishDate!: string;

  public rating!: number;

  public commentsCount!: number;
}

export class FullOfferRdo extends OfferRdo {
  public photos!: string[];

  public roomsCount!: number;

  public guestsCount!: number;

  public amenities!: Amenity[];

  public coordinates!: Coordinates;

  public description!: string;

  public author!: UserRdo;
}
