import {
  AccommodationType,
  AccommodationTypes,
  Amenities,
  Amenity,
  Cities,
  City,
  Coordinates,
} from '../../../types/index.js';
import {
  ArrayMaxSize,
  ArrayMinSize, ArrayUnique,
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn, IsInstance, IsInt, IsMongoId, IsNumber, IsOptional,
  IsString, Max,
  MaxLength, Min,
  MinLength
} from 'class-validator';
import { CreateOfferValidationMessage } from './create-offer.messages.js';

export class UpdateOfferDto {
  @IsOptional()
  @MinLength(10, { message: CreateOfferValidationMessage.title.minLength })
  @MaxLength(100, { message: CreateOfferValidationMessage.title.maxLength })
  public title?: string;

  @IsOptional()
  @MinLength(20, { message: CreateOfferValidationMessage.description.minLength })
  @MaxLength(1024, { message: CreateOfferValidationMessage.description.maxLength })
  public description?: string;

  @IsOptional()
  @IsDateString({}, { message: CreateOfferValidationMessage.publishDate.invalidFormat })
  public publishDate?: Date;

  @IsOptional()
  @IsIn(Cities, { message: CreateOfferValidationMessage.city.invalidFormat })
  public city?: City;

  @IsOptional()
  @IsString({ message: CreateOfferValidationMessage.preview.invalidFormat })
  public preview?: string;

  @IsOptional()
  @IsArray({ message: CreateOfferValidationMessage.photos.invalidFormat })
  @ArrayMinSize(6, { message: CreateOfferValidationMessage.photos.invalidSize })
  @ArrayMaxSize(6, { message: CreateOfferValidationMessage.photos.invalidSize })
  public photos?: string[];

  @IsOptional()
  @IsBoolean({ message: CreateOfferValidationMessage.isPremium.invalidFormat })
  public isPremium?: boolean;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 1 }, { message: CreateOfferValidationMessage.rating.maxDecimalPlaces })
  @Min(1, { message: CreateOfferValidationMessage.rating.minValue })
  @Max(5, { message: CreateOfferValidationMessage.rating.maxValue })
  public rating?: number;

  @IsOptional()
  @IsIn(AccommodationTypes, { message: CreateOfferValidationMessage.accommodationType.invalidFormat })
  public accommodationType?: AccommodationType;

  @IsOptional()
  @IsInt({ message: CreateOfferValidationMessage.roomsCount.invalidFormat })
  @Min(1, { message: CreateOfferValidationMessage.roomsCount.minValue })
  @Max(8, { message: CreateOfferValidationMessage.roomsCount.maxValue })
  public roomsCount?: number;

  @IsOptional()
  @IsInt({ message: CreateOfferValidationMessage.guestsCount.invalidFormat })
  @Min(1, { message: CreateOfferValidationMessage.guestsCount.minValue })
  @Max(10, { message: CreateOfferValidationMessage.guestsCount.maxValue })
  public guestsCount?: number;

  @IsOptional()
  @IsNumber({}, { message: CreateOfferValidationMessage.rentalCost.invalidFormat })
  @Min(100, { message: CreateOfferValidationMessage.rentalCost.minValue })
  @Max(100000, { message: CreateOfferValidationMessage.rentalCost.maxValue })
  public rentalCost?: number;

  @IsOptional()
  @IsArray({ message: CreateOfferValidationMessage.amenities.invalidFormat })
  @ArrayUnique({ message: CreateOfferValidationMessage.amenities.unique })
  @ArrayMinSize(1, { message: CreateOfferValidationMessage.amenities.minSize })
  @IsIn(Amenities, { each: true, message: CreateOfferValidationMessage.amenities.invalidAmenityFormat })
  public amenities?: Amenity[];

  @IsOptional()
  @IsMongoId({ message: CreateOfferValidationMessage.authorId.invalidId })
  public authorId?: string;

  @IsOptional()
  @IsInstance(Coordinates, {message: CreateOfferValidationMessage.coordinates.invalidFormat })
  public coordinates?: Coordinates;
}
