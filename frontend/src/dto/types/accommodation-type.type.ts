export const AccommodationTypes = ['apartment', 'house', 'room', 'hotel'] as const;
export type AccommodationType = typeof AccommodationTypes[number];
