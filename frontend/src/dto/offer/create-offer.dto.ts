import {
  AccommodationType,
  Amenity,
  City,
  Coordinates,
} from '../types';

export class CreateOfferDto {
  public title!: string;

  public description!: string;

  public publishDate!: string;

  public city!: City;

  public preview!: string;

  public photos!: string[];

  public isPremium!: boolean;

  public rating!: number;

  public accommodationType!: AccommodationType;

  public roomsCount!: number;

  public guestsCount!: number;

  public rentalCost!: number;

  public amenities!: Amenity[];

  // public authorId!: string;

  public coordinates!: Coordinates;
}
