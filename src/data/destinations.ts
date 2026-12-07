import { Destination } from '../types/travel';
import { INDIAN_DESTINATIONS } from './indianDestinations';
import { INTERNATIONAL_DESTINATIONS } from './internationalDestinations';

export const INITIAL_DESTINATIONS: Destination[] = [
  ...INDIAN_DESTINATIONS,
  ...INTERNATIONAL_DESTINATIONS,
];
