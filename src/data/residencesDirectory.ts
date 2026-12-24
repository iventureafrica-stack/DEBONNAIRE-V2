import { ASSETS } from './brandFilmData';
import kampalaHero from '../assets/images/residence_kampala_hero_1797941885895.jpg';
import nairobiHero from '../assets/images/residence_nairobi_hero_1797941886219.jpg';
import kigaliHero from '../assets/images/residence_kigali_hero_1797941886827.jpg';
import capetownHero from '../assets/images/residence_capetown_hero_1797941887961.jpg';
import pretoriaHero from '../assets/images/residence_pretoria_hero_1797941889156.jpg';
import suiteBedroom from '../assets/images/residence_suite_bedroom_1797941903823.jpg';
import marbleBath from '../assets/images/residence_marble_bath_1797941905927.jpg';
import rooftopPool from '../assets/images/residence_rooftop_pool_1797941906974.jpg';
import lagoonTerrace from '../assets/images/residence_lagoon_terrace_1797941904799.jpg';
import kitchenDining from '../assets/images/residence_kitchen_dining_1797941905271.jpg';
import oceanBalcony from '../assets/images/residence_ocean_balcony_1797941924533.jpg';
import boutiqueLobby from '../assets/images/residence_boutique_lobby_1797941924074.jpg';
import gardenSuite from '../assets/images/residence_garden_suite_1797941925667.jpg';
import cityLoft from '../assets/images/residence_city_loft_1797941924144.jpg';
import diningVeranda from '../assets/images/residence_dining_veranda_1797941925532.jpg';
import ugandaCountry from '../assets/images/uganda_country_editorial_1798093389080.jpg';
import kampalaCity from '../assets/images/kampala_city_editorial_1798093389363.jpg';
import kenyaCountry from '../assets/images/kenya_country_editorial_1798093389608.jpg';
import nairobiCity from '../assets/images/nairobi_city_editorial_1798093391302.jpg';
import rwandaCountry from '../assets/images/rwanda_country_editorial_1798093411138.jpg';
import kigaliCity from '../assets/images/kigali_city_editorial_1798093410752.jpg';
import southAfricaCountry from '../assets/images/southafrica_country_editorial_1798093412985.jpg';
import capeTownCity from '../assets/images/capetown_city_editorial_1798093410543.jpg';
import pretoriaCity from '../assets/images/pretoria_city_editorial_1798093411735.jpg';

const residenceLibrary = '/assets/aistudio/imgi_17_1100xxs_62e186d4.jpg';
const residenceTeakTerrace = '/assets/aistudio/imgi_19_1100xxs_f4aadfda.jpg';

export type ResidenceMarketId = 'uganda' | 'kenya' | 'rwanda' | 'cape-town' | 'pretoria';

export interface ResidenceProperty {
  id: string;
  rank: number;
  name: string;
  location: string;
  model: string;
  marketId: ResidenceMarketId;
  image: string;
  gallery?: string[];
  description?: string;
  details?: string[];
}

export interface ResidenceMarket {
  id: ResidenceMarketId;
  tabLabel: string;
  heading: string;
  country: string;
  cityLabel: string;
  marketNote: string;
  description: string;
  heroImage: string;
  countryImage: string;
  cityImage: string;
  properties: ResidenceProperty[];
}

export const RESIDENCE_MARKETS: ResidenceMarket[] = [
  {
    id: 'uganda',
    tabLabel: 'Uganda',
    heading: 'Uganda',
    country: 'Uganda',
    cityLabel: 'Kampala',
    marketNote: 'Main market: Kampala and surrounding areas',
    description:
      'Branded executive residences, lakeside resorts, hillside serviced apartments, and boutique apartment hotels positioned across Nsambya, Munyonyo, Nakasero, Kitante, Bukoto, Naguru, and Muyenga.',
    heroImage: kampalaHero,
    countryImage: ugandaCountry,
    cityImage: kampalaCity,
    properties: [
      {
        id: 'ug-1',
        rank: 1,
        name: 'Marriott Executive Apartments',
        location: 'Nsambya',
        model: 'Branded executive residences',
        marketId: 'uganda',
        image: boutiqueLobby,
      },
      {
        id: 'ug-2',
        rank: 2,
        name: 'Mestil Hotels & Residences',
        location: 'Nsambya',
        model: 'Hotel and serviced residences',
        marketId: 'uganda',
        image: '/assets/aistudio/Mestil_Hotels_1_swimmingpool_903fb388.jpg',
        gallery: [
          '/assets/aistudio/Mestil_Hotels_1_swimmingpool_903fb388.jpg',
          '/assets/aistudio/mestil1_675cb1e8.jpg',
        ],
      },
      {
        id: 'ug-11',
        rank: 3,
        name: 'Munyonyo Commonwealth Resort',
        location: 'Munyonyo, Lake Victoria',
        model: 'Lakeside resort and executive residences',
        marketId: 'uganda',
        image: '/assets/aistudio/p-munyonyo-resort_1cf98d91.webp',
        gallery: [
          '/assets/aistudio/p-munyonyo-resort_1cf98d91.webp',
          '/assets/aistudio/p-commonwealth-resort_68fa2ba7.webp',
        ],
      },
      {
        id: 'ug-3',
        rank: 4,
        name: 'Constellation Apartments',
        location: 'Nakasero',
        model: 'Luxury serviced apartments',
        marketId: 'uganda',
        image: '/assets/aistudio/consta14_03b5c31f.jpg',
        gallery: [
          '/assets/aistudio/consta14_03b5c31f.jpg',
          '/assets/aistudio/LPpCxSMUelDY_b9979bc2.jpg',
          '/assets/aistudio/consta1_b6d007ef.jpg',
          '/assets/aistudio/consta12_3d37e93d.jpg',
          '/assets/aistudio/consta13_66f0f8ef.jpg',
        ],
        details: [
          'Nakasero, Kampala',
          'Outdoor Pool, Fitness Center & Restaurant',
          'Terraced Serviced Apartments',
        ],
      },
      {
        id: 'ug-4',
        rank: 5,
        name: 'Speke Apartments Kitante',
        location: 'Kitante',
        model: 'Hotel-style serviced apartments',
        marketId: 'uganda',
        image: ASSETS.residenceSalon,
      },
      {
        id: 'ug-5',
        rank: 6,
        name: 'Bukoto Heights Apartments',
        location: 'Bukoto',
        model: 'Serviced residential apartments',
        marketId: 'uganda',
        image: suiteBedroom,
      },
      {
        id: 'ug-6',
        rank: 7,
        name: 'The Seventeen Apartment Hotel',
        location: 'Naguru',
        model: 'Apartment hotel',
        marketId: 'uganda',
        image: '/assets/aistudio/17_ac5b4d1d.jpg',
        gallery: [
          '/assets/aistudio/17_ac5b4d1d.jpg',
          '/assets/aistudio/17pool_11c577bf.jpg',
          '/assets/aistudio/17s_77cc11e3.jpg',
          '/assets/aistudio/images_7294c7cc.jpg',
        ],
        description:
          'Located in Kampala, 2.7 mi from Nakasero Old Fort, The Seventeen Apartment Hotel offers free WiFi, outdoor swimming pool and on site complimentary private parking. The rooms at The Seventeen Apartment Hotel are fitted with a wardrobe and flat screen TV with cable and satellite channels. All units have a seating area and outdoor furniture. The rooms also have a kitchen with a toaster, electric kettle, microwave, refrigerator and coffee maker. All rooms at the property have a private bathroom with free toiletries. In the wellness area you will find a fitness center and sauna. The property offers car hire services upon request. The property also features a terrace. The nearest airport Entebbe International Airport is set 27 mi from The Seventeen Apartment. The property offers airport shuttle services to its guests.',
        details: [
          '2.7 mi from Nakasero Old Fort · Free WiFi & Parking',
          'Outdoor Swimming Pool, Terrace, Fitness Center & Sauna',
          'Full Kitchenette · Toaster, Kettle, Microwave, Fridge & Coffee Maker',
          'Car Hire & Entebbe Airport Shuttle (27 mi) on Request',
        ],
      },
      {
        id: 'ug-7',
        rank: 8,
        name: 'Athena Apartments',
        location: 'Muyenga',
        model: 'Serviced apartments',
        marketId: 'uganda',
        image: gardenSuite,
      },
      {
        id: 'ug-8',
        rank: 9,
        name: 'Jaffa Suites',
        location: 'Kampala',
        model: 'Furnished serviced suites',
        marketId: 'uganda',
        image: ASSETS.residenceCanopy,
      },
      {
        id: 'ug-9',
        rank: 10,
        name: 'Vee Serviced Apartments & Hotel',
        location: 'Bwebajja',
        model: 'Hotel and serviced apartments',
        marketId: 'uganda',
        image: residenceTeakTerrace,
      },
      {
        id: 'ug-10',
        rank: 11,
        name: 'Abrish Hotel & Apartment',
        location: 'Muyenga',
        model: 'Hotel and apartment combination',
        marketId: 'uganda',
        image: marbleBath,
      },
    ],
  },
  {
    id: 'kenya',
    tabLabel: 'Kenya',
    heading: 'Kenya',
    country: 'Kenya',
    cityLabel: 'Nairobi',
    marketNote: 'Main market: Nairobi',
    description:
      'International serviced suites, leafy boutique sanctuaries, and extended-stay apartment hotels anchored across Westlands, Kilimani, Riverside, and the State House district.',
    heroImage: nairobiHero,
    countryImage: kenyaCountry,
    cityImage: nairobiCity,
    properties: [
      {
        id: 'ke-1',
        rank: 1,
        name: 'Pan Pacific Serviced Suites',
        location: 'Westlands',
        model: 'International serviced residences',
        marketId: 'kenya',
        image: cityLoft,
      },
      {
        id: 'ke-2',
        rank: 2,
        name: 'Somerset Westview Nairobi',
        location: 'Kilimani',
        model: 'Branded serviced apartments',
        marketId: 'kenya',
        image: kitchenDining,
      },
      {
        id: 'ke-3',
        rank: 3,
        name: 'Skynest Residences by CityBlue',
        location: 'Westlands',
        model: 'Luxury apartment residences',
        marketId: 'kenya',
        image: rooftopPool,
      },
      {
        id: 'ke-4',
        rank: 4,
        name: 'Palacina The Residence & Suites',
        location: 'State House area',
        model: 'Boutique hotel and residences',
        marketId: 'kenya',
        image: diningVeranda,
      },
      {
        id: 'ke-5',
        rank: 5,
        name: 'GemSuites Riverside',
        location: 'Riverside',
        model: 'Hotel and serviced apartments',
        marketId: 'kenya',
        image: suiteBedroom,
      },
      {
        id: 'ke-6',
        rank: 6,
        name: 'Yaya Hotel & Apartments',
        location: 'Kilimani',
        model: 'Hotel and serviced apartments',
        marketId: 'kenya',
        image: boutiqueLobby,
      },
      {
        id: 'ke-7',
        rank: 7,
        name: 'Dusit Princess Hotel Residences',
        location: 'Westlands',
        model: 'Hotel and residential suites',
        marketId: 'kenya',
        image: marbleBath,
      },
      {
        id: 'ke-8',
        rank: 8,
        name: 'Executive Residency by Best Western',
        location: 'Riverside',
        model: 'Extended-stay apartment hotel',
        marketId: 'kenya',
        image: residenceLibrary,
      },
      {
        id: 'ke-9',
        rank: 9,
        name: 'Roma Courts Serviced Apartments',
        location: 'Kilimani',
        model: 'Serviced residences',
        marketId: 'kenya',
        image: gardenSuite,
      },
      {
        id: 'ke-10',
        rank: 10,
        name: 'Maskan Suites',
        location: 'Kilimani',
        model: 'Furnished serviced suites',
        marketId: 'kenya',
        image: ASSETS.residenceShutters,
      },
    ],
  },
  {
    id: 'rwanda',
    tabLabel: 'Rwanda',
    heading: 'Rwanda',
    country: 'Rwanda',
    cityLabel: 'Kigali',
    marketNote: 'Main market: Kigali',
    description:
      'Hillside luxury residences, intimate boutique hotels, and calm furnished suites tailored for diplomatic, business, and cultural stays throughout Nyarutarama, Kacyiru, and Gisozi.',
    heroImage: kigaliHero,
    countryImage: rwandaCountry,
    cityImage: kigaliCity,
    properties: [
      {
        id: 'rw-1',
        rank: 1,
        name: 'Century Park Hotel & Residences',
        location: 'Nyarutarama',
        model: 'Hotel and luxury residences',
        marketId: 'rwanda',
        image: gardenSuite,
      },
      {
        id: 'rw-2',
        rank: 2,
        name: 'Touch Africa Residence',
        location: 'Kacyiru',
        model: 'Serviced residences',
        marketId: 'rwanda',
        image: ASSETS.residencePatio,
      },
      {
        id: 'rw-3',
        rank: 3,
        name: 'Madras Hotel & Apartments',
        location: 'Gisozi',
        model: 'Hotel and apartments',
        marketId: 'rwanda',
        image: suiteBedroom,
      },
      {
        id: 'rw-4',
        rank: 4,
        name: 'Kigali Phoenix Serviced Apartments',
        location: 'Kigali',
        model: 'Serviced apartments',
        marketId: 'rwanda',
        image: ASSETS.residenceStudy,
      },
      {
        id: 'rw-5',
        rank: 5,
        name: 'Cascadia Apartments Kigali',
        location: 'Kigali',
        model: 'Residential apartments',
        marketId: 'rwanda',
        image: kitchenDining,
      },
      {
        id: 'rw-6',
        rank: 6,
        name: 'One Click Cozy Suites',
        location: 'Kigali',
        model: 'Serviced suites',
        marketId: 'rwanda',
        image: ASSETS.residenceCanopy,
      },
      {
        id: 'rw-7',
        rank: 7,
        name: 'Hotel Restaurant Hellenique Appartements',
        location: 'Kigali',
        model: 'Hotel and apartment accommodation',
        marketId: 'rwanda',
        image: diningVeranda,
      },
      {
        id: 'rw-8',
        rank: 8,
        name: 'Pili Pili Boutique Hotel',
        location: 'Kigali',
        model: 'Boutique hotel and apartment-style stays',
        marketId: 'rwanda',
        image: residenceTeakTerrace,
      },
      {
        id: 'rw-9',
        rank: 9,
        name: 'Executive Suites',
        location: 'Kigali',
        model: 'Serviced apartments',
        marketId: 'rwanda',
        image: boutiqueLobby,
      },
      {
        id: 'rw-10',
        rank: 10,
        name: 'Greenland HomeINN',
        location: 'Kigali',
        model: 'Furnished apartment accommodation',
        marketId: 'rwanda',
        image: marbleBath,
      },
    ],
  },
  {
    id: 'cape-town',
    tabLabel: 'Cape Town',
    heading: 'Cape Town, South Africa',
    country: 'South Africa',
    cityLabel: 'Cape Town',
    marketNote: 'Key districts: V&A Waterfront, De Waterkant, Sea Point & Foreshore',
    description:
      'Harbor-facing luxury residences, Atlantic Coast aparthotels, and design-forward city hometels spanning De Waterkant, Sea Point, Bantry Bay, V&A Waterfront, and Foreshore.',
    heroImage: capetownHero,
    countryImage: southAfricaCountry,
    cityImage: capeTownCity,
    properties: [
      {
        id: 'cpt-1',
        rank: 1,
        name: 'The Capital Mirage',
        location: 'De Waterkant',
        model: 'Luxury hotel and serviced apartments',
        marketId: 'cape-town',
        image: rooftopPool,
      },
      {
        id: 'cpt-2',
        rank: 2,
        name: 'Latitude Aparthotel by Totalstay',
        location: 'Sea Point',
        model: 'Aparthotel',
        marketId: 'cape-town',
        image: oceanBalcony,
      },
      {
        id: 'cpt-3',
        rank: 3,
        name: 'The Bantry Aparthotel by Totalstay',
        location: 'Bantry Bay',
        model: 'Aparthotel',
        marketId: 'cape-town',
        image: ASSETS.residenceSalon,
      },
      {
        id: 'cpt-4',
        rank: 4,
        name: 'Horizon Aparthotel by Totalstay',
        location: 'Sea Point',
        model: 'Serviced apartments',
        marketId: 'cape-town',
        image: kitchenDining,
      },
      {
        id: 'cpt-5',
        rank: 5,
        name: 'Waterfront Village',
        location: 'V&A Waterfront',
        model: 'Luxury serviced residences',
        marketId: 'cape-town',
        image: marbleBath,
      },
      {
        id: 'cpt-6',
        rank: 6,
        name: 'Lawhill Luxury Apartments',
        location: 'V&A Waterfront',
        model: 'Luxury serviced apartments',
        marketId: 'cape-town',
        image: suiteBedroom,
      },
      {
        id: 'cpt-7',
        rank: 7,
        name: 'The Onyx Apartment Hotel',
        location: 'Foreshore',
        model: 'Apartment hotel',
        marketId: 'cape-town',
        image: cityLoft,
      },
      {
        id: 'cpt-8',
        rank: 8,
        name: 'Icon Serviced Apartments',
        location: 'Foreshore',
        model: 'Serviced residences',
        marketId: 'cape-town',
        image: boutiqueLobby,
      },
      {
        id: 'cpt-9',
        rank: 9,
        name: 'Charles Hope Boutique Hometel',
        location: 'Cape Town CBD',
        model: 'Boutique aparthotel',
        marketId: 'cape-town',
        image: ASSETS.residenceShutters,
      },
      {
        id: 'cpt-10',
        rank: 10,
        name: 'Neighbourgood 84 Harrington',
        location: 'District Six',
        model: 'Aparthotel and co-living concept',
        marketId: 'cape-town',
        image: residenceLibrary,
      },
    ],
  },
  {
    id: 'pretoria',
    tabLabel: 'Pretoria',
    heading: 'Pretoria, South Africa',
    country: 'South Africa',
    cityLabel: 'Pretoria',
    marketNote: 'Main market: Menlyn Maine and Waterkloof Glen',
    description:
      'Contemporary apartment hotels, short- and long-stay executive suites, and crystal-lagoon resort residences concentrated in Menlyn Maine, Menlyn, and Pretoria East.',
    heroImage: pretoriaHero,
    countryImage: southAfricaCountry,
    cityImage: pretoriaCity,
    properties: [
      {
        id: 'pta-1',
        rank: 1,
        name: 'The Capital Menlyn Maine',
        location: 'Menlyn Maine',
        model: 'Hotel and serviced apartments',
        marketId: 'pretoria',
        image: boutiqueLobby,
      },
      {
        id: 'pta-2',
        rank: 2,
        name: 'The Capital Trilogy',
        location: 'Menlyn Maine',
        model: 'Hotel and fully serviced apartments',
        marketId: 'pretoria',
        image: rooftopPool,
      },
      {
        id: 'pta-3',
        rank: 3,
        name: 'Trilogy Luxury Suites',
        location: 'Menlyn Maine',
        model: 'Short- and long-stay apartments',
        marketId: 'pretoria',
        image: suiteBedroom,
      },
      {
        id: 'pta-4',
        rank: 4,
        name: '129 at Menlyn Maine',
        location: 'Menlyn Maine',
        model: 'Serviced apartments',
        marketId: 'pretoria',
        image: kitchenDining,
      },
      {
        id: 'pta-5',
        rank: 5,
        name: 'Menlyn Maine 1413',
        location: 'Menlyn Maine',
        model: 'Furnished serviced apartment',
        marketId: 'pretoria',
        image: cityLoft,
      },
      {
        id: 'pta-6',
        rank: 6,
        name: 'Menlyn Maine Residences 813',
        location: 'Menlyn Maine',
        model: 'Residential-style accommodation',
        marketId: 'pretoria',
        image: ASSETS.residenceSalon,
      },
      {
        id: 'pta-7',
        rank: 7,
        name: 'The Regency 522',
        location: 'Menlyn',
        model: 'Aparthotel / condo hotel',
        marketId: 'pretoria',
        image: marbleBath,
      },
      {
        id: 'pta-8',
        rank: 8,
        name: 'The Regency 305',
        location: 'Menlyn',
        model: 'Serviced apartment',
        marketId: 'pretoria',
        image: residenceLibrary,
      },
      {
        id: 'pta-9',
        rank: 9,
        name: 'The Blyde Crystal Lagoon Luxury Stays',
        location: 'Pretoria East',
        model: 'Resort-style serviced residences',
        marketId: 'pretoria',
        image: lagoonTerrace,
      },
      {
        id: 'pta-10',
        rank: 10,
        name: 'Emerald Studio Menlyn Maine',
        location: 'Menlyn Maine',
        model: 'Furnished apartment accommodation',
        marketId: 'pretoria',
        image: ASSETS.residencePatio,
      },
    ],
  },
];

export const TOTAL_RESIDENCE_PROPERTIES = RESIDENCE_MARKETS.reduce(
  (sum, market) => sum + market.properties.length,
  0
);
