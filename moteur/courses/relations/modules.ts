// Course structure: modules and their chapters. Chapter slugs are globally unique.

export type ModuleDef = {
  slug: string
  order: number
  title: string
  subtitle?: string
  description: string
  icon: string
  chapters: Array<{
    slug: string
    order: number
    title: string
    summary?: string
    sections: string[]
  }>
}

export const MODULES: ModuleDef[] = [
  {
    "slug": "m1-introduction",
    "order": 1,
    "title": "Étudier les relations internationales",
    "subtitle": "Vocabulaire, discipline, ordre et désordre",
    "description": "Ce que recouvrent les relations internationales : relations interétatiques et transnationales, société et communauté internationales, géopolitique, puis la naissance d'une discipline et ce qui a changé depuis la fin de la guerre froide. Introduction du cours.",
    "icon": "BookOpen",
    "chapters": [
      {
        "slug": "vocabulaire-ri",
        "order": 1,
        "title": "Les mots des relations internationales",
        "sections": [
          "01-enjeux-ri",
          "02-international-transnational",
          "03-societe-communaute-systeme"
        ]
      },
      {
        "slug": "discipline-ri",
        "order": 2,
        "title": "Une discipline et son objet",
        "sections": [
          "04-autonomie-discipline",
          "05-theories-ordre-desordre",
          "06-violence-puissance"
        ]
      }
    ]
  },
  {
    "slug": "m2-premiere-moitie-xxe",
    "order": 2,
    "title": "De l'affirmation de l'Occident à 1945",
    "subtitle": "Concert européen, guerres mondiales, entre-deux-guerres",
    "description": "L'affirmation de l'Occident et ses tensions, la fin du concert européen et la Première Guerre mondiale, puis la fragmentation de l'espace mondial et l'échec de la régulation jusqu'à la Seconde Guerre mondiale. Partie 1, chapitre 1, sections 1 et 2.",
    "icon": "Swords",
    "chapters": [
      {
        "slug": "affirmation-occident",
        "order": 1,
        "title": "L'affirmation de l'Occident et ses tensions",
        "sections": [
          "01-partir-de-l-histoire",
          "02-concert-europeen",
          "03-premiere-globalisation",
          "04-colonisation",
          "05-societe-civile"
        ]
      },
      {
        "slug": "fin-concert-europeen",
        "order": 2,
        "title": "La fin du concert européen et la Première Guerre mondiale",
        "sections": [
          "06-essor-etats-unis",
          "07-essor-japon",
          "08-systemes-alliances",
          "09-balkans-guerre"
        ]
      },
      {
        "slug": "fragmentation-espace-mondial",
        "order": 3,
        "title": "La fragmentation de l'espace mondial",
        "sections": [
          "10-fragmentation-economique",
          "11-rupture-ideologique",
          "12-crise-etat"
        ]
      },
      {
        "slug": "echec-regulation",
        "order": 4,
        "title": "L'échec de la régulation internationale",
        "sections": [
          "13-sdn-ideal",
          "14-projets-pacifistes",
          "15-faillite-securite-collective",
          "16-marche-a-la-guerre"
        ]
      }
    ]
  },
  {
    "slug": "m3-guerre-froide",
    "order": 3,
    "title": "La guerre froide (1945-1991)",
    "subtitle": "Décolonisation, ONU, bipolarité",
    "description": "De 1945 à 1991 : la décolonisation, un champ stratégique unifié, l'Organisation des Nations unies, la compétition idéologique et l'affrontement des deux blocs. Partie 1, chapitre 1, section 3.",
    "icon": "Snowflake",
    "chapters": [
      {
        "slug": "decolonisation-espace-strategique",
        "order": 1,
        "title": "Décolonisation et champ stratégique unifié",
        "sections": [
          "01-fin-des-empires",
          "02-etapes-decolonisation",
          "03-champ-strategique-unifie"
        ]
      },
      {
        "slug": "onu-competition-ideologique",
        "order": 2,
        "title": "L'ONU et la compétition idéologique",
        "sections": [
          "04-creation-onu",
          "05-competition-ideologique",
          "06-information-opinion-publique"
        ]
      },
      {
        "slug": "bipolarite",
        "order": 3,
        "title": "La bipolarité",
        "sections": [
          "07-bloc-occidental",
          "08-bloc-de-l-est",
          "09-crises-suez-cuba",
          "10-dissuasion-salt",
          "11-conflits-peripheriques-fin"
        ]
      }
    ]
  },
  {
    "slug": "m4-apres-1990",
    "order": 4,
    "title": "L'hégémonie américaine et son déclin",
    "subtitle": "Nouvel ordre mondial, Pax Americana, ère post-américaine",
    "description": "Depuis 1990 : démocratie, marché et mondialisation, la domination américaine, puis son déclin relatif. Partie 1, chapitre 1, section 4.",
    "icon": "Flag",
    "chapters": [
      {
        "slug": "nouvel-ordre-mondial",
        "order": 1,
        "title": "Le nouvel ordre mondial",
        "sections": [
          "01-hegemonie-unipolaire",
          "02-conversion-economie-marche",
          "03-transformation-violence",
          "04-securite-globale"
        ]
      },
      {
        "slug": "pax-americana",
        "order": 2,
        "title": "La Pax Americana",
        "sections": [
          "05-retenue-strategique",
          "06-menager-russie-diplomatie-preventive",
          "07-ruptures-afghanistan-irak",
          "08-phases-hegemonie-americaine"
        ]
      },
      {
        "slug": "ere-post-americaine",
        "order": 3,
        "title": "L'ère post-américaine",
        "sections": [
          "09-obama-multilateralisme",
          "10-bilan-obama",
          "11-trump-isolationnisme-accru",
          "12-erosion-societe-civile"
        ]
      }
    ]
  },
  {
    "slug": "m5-theories",
    "order": 5,
    "title": "Les théories des relations internationales",
    "subtitle": "Réalisme, libéralisme, marxisme",
    "description": "Les grandes théories échafaudées pour analyser les relations internationales, leurs auteurs et leurs limites. Partie 1, chapitre 2.",
    "icon": "Lightbulb",
    "chapters": [
      {
        "slug": "theorie-realiste",
        "order": 1,
        "title": "La théorie réaliste",
        "sections": [
          "01-realisme-postulats",
          "02-realisme-auteurs-neorealisme",
          "03-realisme-etat-rationnel"
        ]
      },
      {
        "slug": "liberalisme",
        "order": 2,
        "title": "Le libéralisme",
        "sections": [
          "04-liberalisme-postulats",
          "05-liberalisme-individu-etat",
          "06-trois-pax"
        ]
      },
      {
        "slug": "marxisme",
        "order": 3,
        "title": "Le marxisme",
        "sections": [
          "07-marxisme-postulats",
          "08-marxisme-courants-bilan"
        ]
      }
    ]
  },
  {
    "slug": "m6-etats",
    "order": 6,
    "title": "Le règne des États",
    "subtitle": "État, puissance, conflits, frontières",
    "description": "La place centrale de l'État, la puissance comme expression de son intérêt, les conflits entre États, et l'évolution du territoire et des frontières. Partie 2, chapitre 1.",
    "icon": "Castle",
    "chapters": [
      {
        "slug": "centralite-etat",
        "order": 1,
        "title": "La centralité de l'État",
        "sections": [
          "01-regne-des-etats",
          "02-monde-westphalien",
          "03-vagues-etat-nation",
          "04-permanence-etat"
        ]
      },
      {
        "slug": "puissance",
        "order": 2,
        "title": "La puissance",
        "sections": [
          "05-definir-puissance",
          "06-puissance-interet-national",
          "07-puissance-force",
          "08-soft-power-pouvoir"
        ]
      },
      {
        "slug": "conflits-entre-etats",
        "order": 3,
        "title": "Les conflits entre États",
        "sections": [
          "09-guerre-instrument-politique",
          "10-penser-la-guerre",
          "11-guerre-contemporaine"
        ]
      },
      {
        "slug": "territoire-frontieres",
        "order": 4,
        "title": "Territorialité et frontières",
        "sections": [
          "12-notion-frontiere",
          "13-frontiere-libre-circulation",
          "14-globalisation-identites"
        ]
      }
    ]
  },
  {
    "slug": "m7-responsabilite-differends",
    "order": 7,
    "title": "Responsabilité internationale et règlement des différends",
    "subtitle": "Responsabilité, contre-mesures, règlement pacifique",
    "description": "Quand et comment un État engage sa responsabilité internationale, ce qu'elle entraîne, les contre-mesures, puis les moyens de régler un différend : négociation, tiers, enquête, conciliation, arbitrage et juge. Partie 2, chapitre 2, et partie 3, chapitre 1, sections 1 et 2.",
    "icon": "Handshake",
    "chapters": [
      {
        "slug": "engagement-responsabilite",
        "order": 1,
        "title": "L'engagement de la responsabilité internationale",
        "sections": [
          "01-responsabilite-notion",
          "02-fait-illicite-attribution",
          "03-prejudice-protection-diplomatique"
        ]
      },
      {
        "slug": "effets-contre-mesures",
        "order": 2,
        "title": "Effets de la responsabilité et contre-mesures",
        "sections": [
          "04-cessation-reparation",
          "05-retorsion-represailles",
          "06-conditions-contre-mesures"
        ]
      },
      {
        "slug": "moyens-traditionnels",
        "order": 3,
        "title": "Les moyens traditionnels de règlement",
        "sections": [
          "07-differend-voies-reglement",
          "08-negociation",
          "09-bons-offices-mediation",
          "10-enquete-conciliation"
        ]
      },
      {
        "slug": "moyens-juridictionnels",
        "order": 4,
        "title": "Arbitrage et voie judiciaire",
        "sections": [
          "11-juridiction-internationale",
          "12-arbitrage-histoire",
          "13-arbitrage-consentement-sentence",
          "14-voie-judiciaire",
          "15-cour-internationale-justice"
        ]
      }
    ]
  },
  {
    "slug": "m8-force-organisations",
    "order": 8,
    "title": "Recours à la force et organisations internationales",
    "subtitle": "Jus ad bellum, essor et fonctionnement des OI",
    "description": "L'encadrement du recours à la force armée, puis l'essor des organisations internationales, leurs formes, leurs structures, le multilatéralisme et leur place dans l'économie-monde. Partie 3, chapitre 1, section 3, et chapitre 2.",
    "icon": "Shield",
    "chapters": [
      {
        "slug": "recours-force",
        "order": 1,
        "title": "L'encadrement du recours à la force armée",
        "sections": [
          "01-guerre-juste",
          "02-charte-interdiction",
          "03-conseil-securite",
          "04-legitime-defense",
          "05-responsabilite-proteger"
        ]
      },
      {
        "slug": "essor-oi",
        "order": 2,
        "title": "L'essor des organisations internationales",
        "sections": [
          "06-nature-oi",
          "07-expansion-oi",
          "08-raisons-essor",
          "09-formes-cooperation"
        ]
      },
      {
        "slug": "fonctionnement-oi",
        "order": 3,
        "title": "Le fonctionnement des organisations internationales",
        "sections": [
          "10-membres-organes",
          "11-modalites-decision",
          "12-multilateralisme",
          "13-agendas-crise",
          "14-economie-monde",
          "15-securite-investissements-omc"
        ]
      }
    ]
  },
  {
    "slug": "m9-acteurs",
    "order": 9,
    "title": "Les acteurs contemporains",
    "subtitle": "États-Unis, Europe, Russie",
    "description": "Panorama de quelques acteurs d'aujourd'hui : l'hyperpuissance contestée des États-Unis, les défis politiques de l'Europe et le retour au premier plan de la Russie. Partie 4, chapitre 1.",
    "icon": "Users",
    "chapters": [
      {
        "slug": "etats-unis",
        "order": 1,
        "title": "L'hyperpuissance contestée des États-Unis",
        "sections": [
          "01-atouts-puissance-americaine",
          "02-puissance-americaine-contestee"
        ]
      },
      {
        "slug": "europe",
        "order": 2,
        "title": "Les défis politiques de l'Europe",
        "sections": [
          "03-europe-autonomie-strategique",
          "04-europe-elargissement-approfondissement"
        ]
      },
      {
        "slug": "russie",
        "order": 3,
        "title": "Le retour au premier plan de la Russie",
        "sections": [
          "05-russie-retour-puissance",
          "06-russie-faiblesses-equilibre-monde"
        ]
      }
    ]
  }
]
