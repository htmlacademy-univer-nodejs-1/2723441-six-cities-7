import { Comment, Offer, User, City as FrontendCity } from '../../types/types';
import { CommentRdo } from '../../dto/comment/comment.rdo';
import { UserRdo } from '../../dto/user/user.rdo';
import { OfferRdo, FullOfferRdo } from '../../dto/offer/offer.rdo';
import { City } from '../../dto/types';
import { LocationByCity } from '../utils';

export const adaptCommentToClient = (comment: CommentRdo): Comment => ({
  id: comment.id,
  comment: comment.text,
  date: comment.publishDate,
  rating: comment.rating,
  user: adaptUserToClient(comment.author)
});

export const adaptUserToClient = (user: UserRdo): User => ({
  name: user.name,
  avatarUrl: user.avatarPath,
  isPro: user.type === 'Pro',
  email: user.email,
});

export const adaptOfferToClient = (offer: OfferRdo | FullOfferRdo): Offer => {
  const fullOffer = 'photos' in offer ? offer : null;

  return {
    id: offer.id,
    price: offer.rentalCost,
    rating: offer.rating,
    title: offer.title,
    isPremium: offer.isPremium,
    isFavorite: offer.isFavourite,
    city: adaptCityToClient(offer.city),
    location: fullOffer ? fullOffer.coordinates : LocationByCity[offer.city],
    previewImage: offer.preview,
    type: offer.accommodationType,
    bedrooms: fullOffer ? fullOffer.roomsCount : 0,
    description: fullOffer ? fullOffer.description : '',
    goods: fullOffer ? fullOffer.amenities : [],
    host: fullOffer ? adaptUserToClient(fullOffer.author) : {
      name: '',
      avatarUrl: '',
      isPro: false,
      email: '',
    },
    images: fullOffer ? fullOffer.photos : [],
    maxAdults: fullOffer ? fullOffer.guestsCount : 0
  };
};

export const adaptCityToClient = (city: City): FrontendCity => ({
  name: city,
  location: LocationByCity[city]
});
