import {Expose, Type} from 'class-transformer';
import {AccommodationType, Amenity, City} from '../../../types/index.js';
import {UserRdo} from '../../user/rdo/user.rdo.js';
import {CoordinatesRdo} from './coordinates.rdo.js';

export class OfferRdo {
  @Expose()
  public id!: string;

  @Expose()
  public title!: string;

  @Expose()
  public city!: City;

  @Expose()
  public preview!: string;

  @Expose()
  public isPremium!: boolean;

  @Expose()
  public accommodationType!: AccommodationType;

  @Expose()
  public rentalCost!: number;

  @Expose()
  public isFavourite!: boolean;

  @Expose()
  public publishDate!: string;

  @Expose()
  public rating!: number;

  @Expose()
  public commentsCount!: number;
}

export class FullOfferRdo extends OfferRdo {
  @Expose()
  public description!: string;

  @Expose()
  public photos!: string[];

  @Expose()
  public roomsCount!: number;

  @Expose()
  public guestsCount!: number;

  @Expose()
  public amenities!: Amenity[];

  @Expose()
  @Type(() => CoordinatesRdo)
  public coordinates!: CoordinatesRdo;

  @Expose({ name: 'authorId' })
  @Type(() => UserRdo)
  public author!: UserRdo;
}
