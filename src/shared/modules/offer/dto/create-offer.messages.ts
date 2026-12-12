export const CreateOfferValidationMessage = {
  title: {
    minLength: 'Minimum title length must be 10',
    maxLength: 'Maximum title length must be 100',
  },
  description: {
    minLength: 'Minimum description length must be 20',
    maxLength: 'Maximum description length must be 1024',
  },
  publishDate: {
    invalidFormat: 'Publish date must be a valid ISO date',
  },
  city: {
    invalidFormat: 'City must be one of the following: Paris, Cologne, Brussels, Amsterdam, Hamburg, Dusseldorf',
  },
  preview: {
    invalidFormat: 'Preview must be a string',
  },
  photos: {
    invalidFormat: 'Photos must be an array',
    invalidSize: 'There must be exactly 6 photos',
  },
  isPremium: {
    invalidFormat: 'Premium flag must be a boolean',
  },
  rating: {
    invalidFormat: 'Price must be a number',
    maxDecimalPlaces: 'Maximum decimal place is 1',
    minValue: 'Minimum rating is 1',
    maxValue: 'Maximum rating is 5',
  },
  accommodationType: {
    invalidFormat: 'Accommodation Type must be one of the following: apartment, house, room, hotel',
  },
  roomsCount: {
    invalidFormat: 'Price must be an integer',
    minValue: 'Minimum rooms count is 1',
    maxValue: 'Maximum rooms count is 8',
  },
  guestsCount: {
    invalidFormat: 'Price must be an integer',
    minValue: 'Minimum guests count is 1',
    maxValue: 'Maximum guests count is 10',
  },
  rentalCost: {
    invalidFormat: 'Price must be a number',
    minValue: 'Minimum price is 100',
    maxValue: 'Maximum price is 100000',
  },
  amenities: {
    invalidFormat: 'Amenities must be an array',
    unique: 'Amenities must be unique',
    minSize: 'There must be at least 1 amenity',
    invalidAmenityFormat: 'Amenities must be one of the following: Breakfast, Air conditioning, Laptop friendly workspace, Baby seat, Washer, Towels, Fridge',
  },
  authorId: {
    invalidId: 'userId field must be a valid id',
  },
  coordinates: {
    invalidFormat: 'Coordinates must have latitude and longitude',
  },
} as const;
