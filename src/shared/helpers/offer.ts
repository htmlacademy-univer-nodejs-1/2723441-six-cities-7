import { isAccommodationType, isAmenityArray, isCity, Offer } from '../types/index.js';

export function createOffer(offerData: string) : Offer {
  const [
    title,
    description,
    publishDate,
    city,
    preview,
    photos,
    isPremium,
    rating,
    accommodationType,
    roomsCount,
    guestsCount,
    rentalCost,
    amenities,
    authorId,
    commentsCount,
    coordinates
  ] = offerData.replace('\n', '').split('\t');

  return {
    title,
    description,
    publishDate: new Date(publishDate),
    city: isCity(city),
    preview,
    photos: photos.split(';'),
    isPremium: isPremium === 'true',
    rating: Number.parseFloat(rating),
    accommodationType: isAccommodationType(accommodationType),
    roomsCount: Number.parseInt(roomsCount, 10),
    guestsCount: Number.parseInt(guestsCount, 10),
    rentalCost: Number.parseInt(rentalCost, 10),
    amenities: isAmenityArray(amenities.split(';')),
    author: authorId,
    commentsCount: Number.parseInt(commentsCount, 10),
    coordinates: {
      latitude: Number.parseFloat(coordinates.split(';')[0]),
      longitude: Number.parseFloat(coordinates.split(';')[1]),
    }
  };
}
