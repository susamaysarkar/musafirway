import { Destination } from '../types/travel';
import { INDIAN_DESTINATIONS_NORTH_SOUTH } from './indianDestinationsNorthSouth';
import { INDIAN_DESTINATIONS_EAST_WEST } from './indianDestinationsEastWest';

export const INDIAN_DESTINATIONS: Destination[] = [
  ...INDIAN_DESTINATIONS_NORTH_SOUTH,
  ...INDIAN_DESTINATIONS_EAST_WEST,
];
