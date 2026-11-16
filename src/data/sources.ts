import type { SourceRecord } from '../domain/types';

export const sources: SourceRecord[] = [
  {
    id: 'iata-2026-guidance',
    owner: 'International Air Transport Association (IATA)',
    title: 'IATA Guidance Supports Clearer and More Consistent In-Cabin Pet Travel',
    url: 'https://www.iata.org/en/pressroom/2026-releases/07-15-iata-guidance-supports-clearer-more-consistent-in-cabin-pet-travel/',
    retrievedAt: '2026-09-07',
  },
  {
    id: 'ec-pet-entry',
    owner: 'European Commission',
    title: 'Bringing a pet into the EU from a non-EU country',
    url: 'https://food.ec.europa.eu/animals/live-animal-movements/dogs-cats-and-ferrets/bringing-pet-eu-non-eu-country_en',
    retrievedAt: '2026-09-07',
  },
  {
    id: 'lufthansa-cabin-pet',
    owner: 'Lufthansa',
    title: 'Animals as additional carry-on baggage',
    url: 'https://www.lufthansa.com/de/de/tiere-als-handgepaeck',
    retrievedAt: '2026-09-07',
  },
];
