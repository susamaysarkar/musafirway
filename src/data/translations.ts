import { LanguageCode } from '../types/travel';

export interface TranslationDictionary {
  nav: {
    home: string;
    destinations: string;
    tours: string;
    services: string;
    tripPlanner: string;
    journal: string;
    about: string;
    faq: string;
    contact: string;
    admin: string;
    planTrip: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    exploreCta: string;
    planCta: string;
    searchDestination: string;
    searchStyle: string;
    searchDuration: string;
    searchButton: string;
  };
  common: {
    startingFrom: string;
    perPerson: string;
    viewDestination: string;
    viewDetails: string;
    enquireNow: string;
    bestTime: string;
    duration: string;
    allStyles: string;
    anyDuration: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: {
    nav: {
      home: 'Home',
      destinations: 'Destinations',
      tours: 'Tour Packages',
      services: 'Services',
      tripPlanner: 'Trip Planner',
      journal: 'Travel Journal',
      about: 'About Us',
      faq: 'FAQ',
      contact: 'Contact Us',
      admin: 'Studio CMS',
      planTrip: 'Plan Your Trip',
    },
    hero: {
      eyebrow: 'MusafirWay · Every Journey Has a Story.',
      headline: 'Discover India & The World. Every Journey Has a Story.',
      subheadline:
        'Thoughtfully paced domestic Indian holidays and international journeys—designed around remarkable stays, seamless logistics, and genuine local discovery.',
      exploreCta: 'Explore Destinations',
      planCta: 'Plan Your Trip',
      searchDestination: 'Where to?',
      searchStyle: 'Travel Style',
      searchDuration: 'Duration',
      searchButton: 'Find Journeys',
    },
    common: {
      startingFrom: 'Indicative From',
      perPerson: 'per traveler',
      viewDestination: 'Explore Destination',
      viewDetails: 'View Package',
      enquireNow: 'Enquire Now',
      bestTime: 'Best Season',
      duration: 'Duration',
      allStyles: 'All Styles',
      anyDuration: 'Any Length',
    },
  },
  fr: {
    nav: {
      home: 'Accueil',
      destinations: 'Destinations',
      tours: 'Forfaits',
      services: 'Services',
      tripPlanner: 'Sur-Mesure',
      journal: 'Carnet',
      about: 'À Propos',
      faq: 'FAQ',
      contact: 'Contact',
      admin: 'Studio CMS',
      planTrip: 'Planifier un Voyage',
    },
    hero: {
      eyebrow: 'Voyages en Inde & à l’International · Sur-Mesure',
      headline: 'Découvrir des Lieux. Créer des Histoires. Voyager Autrement.',
      subheadline:
        'Des itinéraires en Inde et à travers le monde conçus autour de demeures singulières, de rencontres authentiques et d’une organisation fluide.',
      exploreCta: 'Explorer les Destinations',
      planCta: 'Planifier un Voyage',
      searchDestination: 'Destination',
      searchStyle: 'Style de Voyage',
      searchDuration: 'Durée',
      searchButton: 'Rechercher',
    },
    common: {
      startingFrom: 'Indicatif dès',
      perPerson: 'par voyageur',
      viewDestination: 'Voir la Destination',
      viewDetails: 'Voir le Forfait',
      enquireNow: 'Demander un Devis',
      bestTime: 'Meilleure Saison',
      duration: 'Durée',
      allStyles: 'Tous les Styles',
      anyDuration: 'Toute Durée',
    },
  },
  es: {
    nav: {
      home: 'Inicio',
      destinations: 'Destinos',
      tours: 'Paquetes',
      services: 'Servicios',
      tripPlanner: 'A Medida',
      journal: 'Blog',
      about: 'Nosotros',
      faq: 'Preguntas',
      contact: 'Contacto',
      admin: 'Studio CMS',
      planTrip: 'Planificar Viaje',
    },
    hero: {
      eyebrow: 'Viajes por India e Internacionales · Diseño a Medida',
      headline: 'Descubre Lugares. Crea Historias. Viaja Más Allá de lo Ordinario.',
      subheadline:
        'Vacaciones en India y expediciones internacionales diseñadas con calma, estancias memorables y atención personalizada.',
      exploreCta: 'Explorar Destinos',
      planCta: 'Planificar Viaje',
      searchDestination: '¿Adónde ir?',
      searchStyle: 'Estilo de Viaje',
      searchDuration: 'Duración',
      searchButton: 'Buscar Viajes',
    },
    common: {
      startingFrom: 'Desde (indicativo)',
      perPerson: 'por viajero',
      viewDestination: 'Ver Destino',
      viewDetails: 'Ver Paquete',
      enquireNow: 'Solicitar Propuesta',
      bestTime: 'Mejor Época',
      duration: 'Duración',
      allStyles: 'Todos los Estilos',
      anyDuration: 'Cualquier Duración',
    },
  },
  de: {
    nav: {
      home: 'Startseite',
      destinations: 'Reiseziele',
      tours: 'Reisepakete',
      services: 'Leistungen',
      tripPlanner: 'Reiseplaner',
      journal: 'Reiseblog',
      about: 'Über Uns',
      faq: 'FAQ',
      contact: 'Kontakt',
      admin: 'Studio CMS',
      planTrip: 'Reise Planen',
    },
    hero: {
      eyebrow: 'Indien- & Fernreisen · Maßgeschneiderte Urlaubserlebnisse',
      headline: 'Orte Entdecken. Geschichten Schreiben. Außergewöhnlich Reisen.',
      subheadline:
        'Sorgfältig geplante Reisen durch Indien und die Welt – geprägt von besonderer Gastfreundschaft, Komfort und echter Entdeckung.',
      exploreCta: 'Reiseziele Entdecken',
      planCta: 'Reise Planen',
      searchDestination: 'Reiseziel',
      searchStyle: 'Reiseart',
      searchDuration: 'Reisedauer',
      searchButton: 'Reisen Finden',
    },
    common: {
      startingFrom: 'Richtpreis ab',
      perPerson: 'pro Reisenden',
      viewDestination: 'Reiseziel Ansehen',
      viewDetails: 'Paket Ansehen',
      enquireNow: 'Unverbindlich Anfragen',
      bestTime: 'Beste Reisezeit',
      duration: 'Dauer',
      allStyles: 'Alle Reisearten',
      anyDuration: 'Beliebige Dauer',
    },
  },
};
