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
    slug: "m1-chose-bien-patrimoine",
    order: 1,
    title: "La chose, le bien et le patrimoine",
    subtitle: "Les notions de base du droit des biens",
    description:
      "Ce qu'est une chose, comment elle devient un bien, l'esprit du droit des biens, puis le patrimoine : universalité de droit, théorie de l'unicité d'Aubry et Rau et ses évolutions vers les patrimoines d'affectation. Introduction et partie préliminaire du cours.",
    icon: "Package",
    chapters: [
      {
        slug: "chose-et-bien",
        order: 1,
        title: "De la chose au bien",
        summary: "Personnes et choses, appropriation, valeur, esprit du droit des biens.",
        sections: ["01-chose-et-bien", "02-esprit-droit-biens"],
      },
      {
        slug: "theorie-patrimoine",
        order: 2,
        title: "La théorie du patrimoine",
        summary: "Universalité de droit, gage général des créanciers, unicité du patrimoine.",
        sections: ["03-patrimoine-universalite", "04-unicite-patrimoine"],
      },
      {
        slug: "evolutions-patrimoine",
        order: 3,
        title: "Les évolutions de la théorie du patrimoine",
        summary: "Sociétés unipersonnelles, résidence insaisissable, entrepreneur individuel, fiducie.",
        sections: ["05-attenuations-unicite", "06-patrimoines-affectation"],
      },
    ],
  },
  {
    slug: "m2-meubles-immeubles",
    order: 2,
    title: "Les meubles et les immeubles",
    subtitle: "La distinction fondamentale du droit des biens",
    description:
      "Pourquoi le droit distingue les meubles et les immeubles, les trois catégories d'immeubles de l'article 517, les meubles par nature, par anticipation et par détermination de la loi, et le statut de l'animal depuis 2015. Partie 1, titre I, chapitre 1, section 1.",
    icon: "Building2",
    chapters: [
      {
        slug: "distinction-meubles-immeubles",
        order: 1,
        title: "Une distinction fondamentale",
        summary: "Le critère du mouvement et les enjeux de la distinction.",
        sections: ["01-enjeux-distinction"],
      },
      {
        slug: "immeubles",
        order: 2,
        title: "Les immeubles",
        summary: "Immeubles par nature, par destination et par l'objet auquel ils s'appliquent.",
        sections: ["02-immeubles-par-nature", "03-immeubles-par-destination"],
      },
      {
        slug: "meubles-animaux",
        order: 3,
        title: "Les meubles et les êtres vivants",
        summary: "Les trois catégories de meubles, et l'animal, être vivant doué de sensibilité.",
        sections: ["04-meubles", "05-animaux"],
      },
    ],
  },
  {
    slug: "m3-classifications-choses",
    order: 3,
    title: "Les autres classifications des choses",
    subtitle: "Genre, fongibilité, appropriation, commerce, domanialité",
    description:
      "Les choses de genre et les corps certains, la fongibilité, la consomptibilité, puis les distinctions d'origine juridique : choses appropriées ou non, choses dans le commerce ou hors du commerce, domaine public et domaine privé. Partie 1, titre I, fin du chapitre 1 et chapitre 2.",
    icon: "Shapes",
    chapters: [
      {
        slug: "distinctions-materielles",
        order: 1,
        title: "Genre, fongibilité et consomptibilité",
        summary: "Choses de genre et corps certains, choses fongibles, choses consomptibles.",
        sections: ["01-genre-corps-certain", "02-fongibilite", "03-consomptibilite"],
      },
      {
        slug: "choses-non-appropriees",
        order: 2,
        title: "Les choses non appropriées",
        summary: "Choses communes, biens vacants, choses sans maître et choses abandonnées.",
        sections: ["04-choses-non-appropriees"],
      },
      {
        slug: "commerce-domanialite",
        order: 3,
        title: "Le commerce juridique et le domaine public",
        summary: "Choses hors du commerce, corps humain, domaine public et domaine privé.",
        sections: ["05-hors-commerce", "06-domaine-public"],
      },
    ],
  },
  {
    slug: "m4-incorporels-monnaie",
    order: 4,
    title: "Les choses incorporelles et la monnaie",
    subtitle: "Créances, œuvres de l'esprit, monnaie",
    description:
      "Les créances traitées comme des biens, les œuvres de l'esprit et leur support, les droits moraux et patrimoniaux de l'auteur, puis la monnaie : ses fonctions, ses formes et ses particularités. Partie 1, titres II et III.",
    icon: "Coins",
    chapters: [
      {
        slug: "choses-incorporelles",
        order: 1,
        title: "Les choses incorporelles",
        summary: "Les créances, traitées comme des biens, et les œuvres de l'esprit.",
        sections: ["01-creances", "02-oeuvres-esprit"],
      },
      {
        slug: "monnaie",
        order: 2,
        title: "La monnaie",
        summary: "Unité de valeur et de paiement, nominalisme, fongibilité, cours légal.",
        sections: ["03-fonctions-monnaie", "04-particularites-monnaie"],
      },
    ],
  },
  {
    slug: "m5-droit-reel-propriete",
    order: 5,
    title: "Le droit réel et le contenu de la propriété",
    subtitle: "Droit réel, histoire de la propriété, usus, fructus, abusus",
    description:
      "La distinction du droit réel et du droit personnel, la conception historique de la propriété, de Rome à la Révolution, la propriété droit fondamental, puis ses composantes : l'usus et l'image des biens, le fructus, l'abusus. Partie 2, titre préliminaire et titre I, chapitre 1 et début du chapitre 2.",
    icon: "Key",
    chapters: [
      {
        slug: "droit-reel-personnel",
        order: 1,
        title: "Droit réel et droit personnel",
        summary: "Structure, opposabilité, droit de suite, droit de préférence.",
        sections: ["01-structure-droit-reel", "02-opposabilite-suite-preference"],
      },
      {
        slug: "conception-historique",
        order: 2,
        title: "La conception historique de la propriété",
        summary: "Rome, l'Ancien Régime, la Révolution et la propriété droit fondamental.",
        sections: ["03-histoire-propriete", "04-propriete-droit-fondamental"],
      },
      {
        slug: "composantes-propriete",
        order: 3,
        title: "Les composantes de la propriété",
        summary: "Article 544 : user, jouir et disposer.",
        sections: ["05-usus-image", "06-fructus", "07-abusus"],
      },
    ],
  },
  {
    slug: "m6-caracteres-possession",
    order: 6,
    title: "Les caractères de la propriété et la possession",
    subtitle: "Absolu, exclusif, perpétuel ; corpus, animus, usucapion",
    description:
      "Les trois caractères de la propriété et leurs limites, dont l'abus de droit, puis la possession : ses éléments, ses caractères, son effet probatoire, la protection possessoire et son effet acquisitif, l'usucapion des immeubles et la règle « en fait de meubles, la possession vaut titre ». Partie 2, titre I, chapitre 2, section 1.",
    icon: "Hand",
    chapters: [
      {
        slug: "caracteres-propriete",
        order: 1,
        title: "Les caractères de la propriété",
        summary: "Un droit absolu, exclusif et perpétuel, aux limites croissantes.",
        sections: ["01-caractere-absolu", "02-exclusif-perpetuel"],
      },
      {
        slug: "possession",
        order: 2,
        title: "La possession",
        summary: "Corpus et animus, caractères, effet probatoire et protection possessoire.",
        sections: ["03-corpus-animus", "04-caracteres-possession", "05-preuve-protection-possession"],
      },
      {
        slug: "effet-acquisitif",
        order: 3,
        title: "L'effet acquisitif de la possession",
        summary: "Usucapion trentenaire et abrégée, régime, possession des meubles.",
        sections: ["06-usucapion", "07-regime-usucapion", "08-possession-vaut-titre"],
      },
    ],
  },
  {
    slug: "m7-acquerir-defendre",
    order: 7,
    title: "Acquérir et défendre la propriété",
    subtitle: "Accession, occupation, transfert, revendication, preuve",
    description:
      "Les modes originaires d'acquisition (accession immobilière et mobilière, occupation, trésor, épaves), les modes dérivés et le transfert solo consensu, puis la défense de la propriété : action en revendication, restitutions, impenses et preuve de la propriété. Partie 2, titre I, chapitre 2, section 2.",
    icon: "ShieldCheck",
    chapters: [
      {
        slug: "accession",
        order: 1,
        title: "L'acquisition par accession",
        summary: "L'accessoire suit le principal : immeubles, eaux et meubles.",
        sections: ["01-accession-principe", "02-accession-immobiliere", "03-accession-mobiliere"],
      },
      {
        slug: "occupation-modes-derives",
        order: 2,
        title: "Occupation et modes dérivés",
        summary: "Choses abandonnées, trésor, épaves, transfert par le seul consentement.",
        sections: ["04-occupation", "05-modes-derives"],
      },
      {
        slug: "defendre-propriete",
        order: 3,
        title: "Défendre sa propriété",
        summary: "Action en revendication et preuve de la propriété.",
        sections: ["06-revendication", "07-preuve-propriete"],
      },
    ],
  },
  {
    slug: "m8-proprietes-speciales",
    order: 8,
    title: "Les propriétés spéciales",
    subtitle: "Indivision, copropriété, fiducie",
    description:
      "Les propriétés collectives (l'indivision, sa masse, sa gestion et sa jouissance ; la copropriété des immeubles bâtis, ses lots, ses charges et ses organes) puis la propriété déléguée : la fiducie. Partie 2, titre I, chapitre 2 bis.",
    icon: "Users",
    chapters: [
      {
        slug: "indivision",
        order: 1,
        title: "L'indivision",
        summary: "Masse indivise et quotes-parts, gestion, créanciers, jouissance et partage.",
        sections: ["01-indivision-notion", "02-masse-indivise", "03-gestion-indivision"],
      },
      {
        slug: "copropriete",
        order: 2,
        title: "La copropriété des immeubles bâtis",
        summary: "Loi du 10 juillet 1965 : lots, droits, charges, syndicat et syndic.",
        sections: ["04-copropriete-lots", "05-copropriete-droits-charges", "06-copropriete-organes"],
      },
      {
        slug: "fiducie",
        order: 3,
        title: "La fiducie",
        summary: "La propriété déléguée : constituant, fiduciaire, bénéficiaire.",
        sections: ["07-fiducie"],
      },
    ],
  },
  {
    slug: "m9-droits-chose-autrui",
    order: 9,
    title: "Les droits réels sur la chose d'autrui",
    subtitle: "Usufruit, usage et habitation, emphytéose, droit de jouissance spéciale",
    description:
      "Le démembrement de la propriété : l'usufruit, sa constitution, son extinction, les droits et devoirs de l'usufruitier et du nu-propriétaire ; puis les droits d'usage et d'habitation, l'emphytéose et le droit réel de jouissance spéciale. Partie 2, titre II.",
    icon: "Split",
    chapters: [
      {
        slug: "usufruit",
        order: 1,
        title: "L'usufruit",
        summary: "Usufruitier et nu-propriétaire, constitution, extinction, réparations.",
        sections: ["01-usufruit-notion", "02-usufruit-constitution-extinction", "03-usufruitier-nu-proprietaire"],
      },
      {
        slug: "autres-droits-reels",
        order: 2,
        title: "Les autres droits réels sur la chose d'autrui",
        summary: "Usage et habitation, emphytéose, numerus clausus et Maison de Poésie.",
        sections: ["04-usage-habitation", "05-emphyteose-jouissance-speciale"],
      },
    ],
  },
  {
    slug: "m10-voisinage-servitudes",
    order: 10,
    title: "Les rapports entre les droits réels",
    subtitle: "Voisinage, superficie, servitudes",
    description:
      "Les rapports entre propriétés voisines : bornage, clôtures, murs mitoyens, trouble anormal de voisinage, puis la superposition des propriétés (superficie et volumes) et les servitudes, leur notion et leurs sources. Partie 2, titre III. Les notes s'arrêtent aux sources des servitudes.",
    icon: "Fence",
    chapters: [
      {
        slug: "delimitation-voisinage",
        order: 1,
        title: "La délimitation du voisinage",
        summary: "Bornage, droit de se clore, murs privatifs et mitoyens.",
        sections: ["01-bornage-clotures", "02-murs-mitoyennete"],
      },
      {
        slug: "relations-voisinage",
        order: 2,
        title: "Relations de voisinage et superposition",
        summary: "Trouble anormal de voisinage, droit de superficie et division en volumes.",
        sections: ["03-trouble-anormal", "04-superficie-volumes"],
      },
      {
        slug: "servitudes",
        order: 3,
        title: "Les servitudes",
        summary: "Fonds dominant et fonds servant, sources, acquisition par possession.",
        sections: ["05-servitude-notion", "06-servitude-sources"],
      },
    ],
  },
]
