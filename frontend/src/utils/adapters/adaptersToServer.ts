import {CommentAuth, Location, NewOffer, Offer, UserAuth, UserRegister} from '../../types/types';
import {CreateCommentDto} from '../../dto/comment/create-comment.dto';
import {CoordinatesDto} from '../../dto/offer/coordinates.dto';
import {CreateOfferDto} from '../../dto/offer/create-offer.dto';
import {UpdateOfferDto} from '../../dto/offer/update-offer.dto';
import {isAmenityArray, isCity} from '../../dto/types';
import {LoginUserDto} from '../../dto/user/login-user.dto';
import {CreateUserDto} from '../../dto/user/create-user.dto';

export const adaptCommentAuthToServer = (comment: CommentAuth): Pick<CreateCommentDto, 'text' | 'rating'> => ({
  text: comment.comment,
  rating: comment.rating,
});

export const adaptLocationToServer = (location: Location): CoordinatesDto => ({
  latitude: location.latitude,
  longitude: location.longitude,
});

export const adaptNewOfferToServer = (
  offer: NewOffer
): Omit<CreateOfferDto, 'preview' | 'photos'> => ({
  title: offer.title,
  description: offer.description,
  publishDate: new Date().toISOString(),
  city: isCity(offer.city.name),
  isPremium: offer.isPremium,
  rating: 5,
  accommodationType: offer.type,
  roomsCount: offer.bedrooms,
  guestsCount: offer.maxAdults,
  rentalCost: offer.price,
  amenities: isAmenityArray(offer.goods),
  coordinates: adaptLocationToServer(offer.location),
});

export const adaptNewOfferToFormData = (offer: NewOffer): FormData => {
  const dto = adaptNewOfferToServer(offer);
  const formData = new FormData();

  formData.append('title', dto.title);
  formData.append('description', dto.description);
  formData.append('publishDate', dto.publishDate);
  formData.append('city', dto.city);
  formData.append('isPremium', String(dto.isPremium));
  formData.append('rating', String(dto.rating));
  formData.append('accommodationType', dto.accommodationType);
  formData.append('roomsCount', String(dto.roomsCount));
  formData.append('guestsCount', String(dto.guestsCount));
  formData.append('rentalCost', String(dto.rentalCost));
  formData.append('amenities', JSON.stringify(dto.amenities));
  formData.append('coordinates', JSON.stringify(dto.coordinates));

  if (offer.previewImage) {
    formData.append('preview', offer.previewImage);
  }

  offer.photos.forEach((photo) => formData.append('photos', photo));

  return formData;
};

export const adaptOfferToServer = (offer: Offer): UpdateOfferDto => ({
  title: offer.title,
  description: offer.description,
  city: isCity(offer.city.name),
  preview: offer.previewImage,
  photos: offer.images,
  isPremium: offer.isPremium,
  rating: offer.rating,
  accommodationType: offer.type,
  roomsCount: offer.bedrooms,
  guestsCount: offer.maxAdults,
  rentalCost: offer.price,
  amenities: isAmenityArray(offer.goods),
  coordinates: adaptLocationToServer(offer.location),
});

export const adaptUserAuthToServer = (user: UserAuth): LoginUserDto => ({
  email: user.email,
  password: user.password,
});

export const adaptUserRegisterToServer = (user: UserRegister): CreateUserDto => ({
  name: user.name,
  email: user.email,
  password: user.password,
  type: user.isPro ? 'Pro' : 'Standard'
});
