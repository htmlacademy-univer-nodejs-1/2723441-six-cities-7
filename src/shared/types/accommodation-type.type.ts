export const AccommodationTypes = ['apartment', 'house', 'room', 'hotel'] as const;
export type AccommodationType = typeof AccommodationTypes[number];

export function isAccommodationType(type: string): AccommodationType {
  const found = AccommodationTypes.find((el) => el === type);
  if (!found) {
    throw new Error(`Unknown accommodation type '${type}'`);
  }
  return found;
}
