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
    "title": "Qu'est-ce que le droit pénal ?",
    "subtitle": "Histoire, place et objet du droit pénal",
    "description": "Du passage de la vengeance privée à la justice publique jusqu'au droit pénal humaniste d'aujourd'hui, la place du droit pénal dans le droit, son double objet, le crime et le criminel, et ce que couvre le droit pénal général. Introduction du cours.",
    "icon": "Scale",
    "chapters": [
      {
        "slug": "histoire-droit-penal",
        "order": 1,
        "title": "Une construction historique",
        "sections": [
          "01-objet-droit-penal",
          "02-vengeance-ancien-regime",
          "03-legalite-humanisation",
          "04-courant-classique",
          "05-determinisme",
          "06-defense-sociale"
        ]
      },
      {
        "slug": "place-droit-penal",
        "order": 2,
        "title": "Localisation et détermination du droit pénal",
        "sections": [
          "07-localisation-droit-mixte",
          "08-conception-objective",
          "09-conception-subjective"
        ]
      },
      {
        "slug": "droit-penal-general",
        "order": 3,
        "title": "Le droit pénal général",
        "sections": [
          "10-droit-penal-general"
        ]
      }
    ]
  },
  {
    "slug": "m2-sources",
    "order": 2,
    "title": "Les sources de la loi pénale",
    "subtitle": "Sources nationales et supranationales, contrôles",
    "description": "Les sources écrites et non écrites du droit pénal, la Convention européenne des droits de l'homme et le droit de l'Union, puis la hiérarchie des sources et les contrôles de constitutionnalité, de conventionnalité et de légalité. Partie 1, titre I, chapitre 1.",
    "icon": "Library",
    "chapters": [
      {
        "slug": "sources-nationales",
        "order": 1,
        "title": "Les sources nationales",
        "sections": [
          "01-constitution-source-penale",
          "02-loi-reglement-penal",
          "03-coutume-penal",
          "04-jurisprudence-penal"
        ]
      },
      {
        "slug": "sources-supranationales",
        "order": 2,
        "title": "Les sources supranationales",
        "sections": [
          "05-conseil-europe-penal",
          "06-union-europeenne-penal"
        ]
      },
      {
        "slug": "hierarchie-sources",
        "order": 3,
        "title": "La hiérarchie des sources et ses contrôles",
        "sections": [
          "07-controle-constitutionnalite-penal",
          "08-controle-conventionnalite-penal",
          "09-controle-legalite-penal"
        ]
      }
    ]
  },
  {
    "slug": "m3-qualites",
    "order": 3,
    "title": "Les qualités de la loi pénale",
    "subtitle": "Nécessité, prédétermination, interprétation stricte",
    "description": "Une loi pénale nécessaire, qui protège des valeurs sociales sans doublon d'incrimination, prévisible, qui prédétermine l'infraction et la peine, et interprétée strictement. Partie 1, titre I, chapitre 2.",
    "icon": "Gavel",
    "chapters": [
      {
        "slug": "necessite-loi-penale",
        "order": 1,
        "title": "La nécessité de la loi pénale",
        "sections": [
          "01-necessite-fondement",
          "02-valeurs-sociales-fondamentales",
          "03-doublon-incrimination",
          "04-incriminations-symboliques",
          "05-proportionnalite-loi-penale"
        ]
      },
      {
        "slug": "predetermination-loi-penale",
        "order": 2,
        "title": "La prédétermination de la loi pénale",
        "sections": [
          "06-legalite-formelle-justifications",
          "07-legalite-formelle-consecration",
          "08-legalite-materielle-sens",
          "09-clarte-precision-jurisprudence"
        ]
      },
      {
        "slug": "interpretation-loi-penale",
        "order": 3,
        "title": "L'interprétation de la loi pénale",
        "sections": [
          "10-necessite-interpretation",
          "11-interpretation-stricte-cadre-positif",
          "12-interpretations-proscrites",
          "13-methodes-exclues",
          "14-methodes-retenues",
          "15-hierarchie-interpretations"
        ]
      }
    ]
  },
  {
    "slug": "m4-application",
    "order": 4,
    "title": "L'application de la loi pénale dans le temps et dans l'espace",
    "subtitle": "Non-rétroactivité, rétroactivité in mitius, territoire",
    "description": "Les lois de fond plus sévères ne rétroagissent pas, les plus douces rétroagissent ; l'étendue de ces principes, l'application immédiate des lois de forme, puis l'application de la loi pénale dans l'espace. Partie 1, titre II.",
    "icon": "Clock",
    "chapters": [
      {
        "slug": "principes-temps",
        "order": 1,
        "title": "Les principes applicables aux lois de fond",
        "sections": [
          "01-conflit-lois-temps",
          "02-non-retroactivite-in-pejus",
          "03-lois-interpretatives",
          "04-retroactivite-in-mitius",
          "05-fondements-in-mitius",
          "06-exceptions-in-mitius",
          "07-temporalite-loi-nouvelle",
          "08-severite-loi-nouvelle"
        ]
      },
      {
        "slug": "etendue-principes",
        "order": 2,
        "title": "L'étendue des principes",
        "sections": [
          "09-etendue-formelle",
          "10-cedh-evolutions-jurisprudentielles",
          "11-chambre-criminelle-jurisprudence",
          "12-lois-incrimination-responsabilite",
          "13-lois-penalite-execution",
          "14-mesures-surete"
        ]
      },
      {
        "slug": "lois-de-forme",
        "order": 3,
        "title": "L'application immédiate des lois de forme",
        "sections": [
          "15-application-immediate-lois-forme",
          "16-exceptions-application-immediate"
        ]
      },
      {
        "slug": "application-espace",
        "order": 4,
        "title": "L'application dans l'espace",
        "sections": [
          "17-conflit-lois-espace",
          "18-systemes-competence-espace"
        ]
      }
    ]
  },
  {
    "slug": "m5-infraction",
    "order": 5,
    "title": "L'infraction : définition, classifications, qualification",
    "subtitle": "Définition, classifications, qualification",
    "description": "Ce qu'est une infraction, la classification tripartite selon la gravité, les infractions politiques, de presse et militaires, puis le choix de la qualification et le cumul depuis le 15 décembre 2021. Partie 2, titre I.",
    "icon": "ShieldAlert",
    "chapters": [
      {
        "slug": "definition-infraction",
        "order": 1,
        "title": "La définition de l'infraction",
        "sections": [
          "01-elements-infraction",
          "02-definition-abstraite",
          "03-interdit-sans-peine"
        ]
      },
      {
        "slug": "classification-gravite",
        "order": 2,
        "title": "La classification selon la gravité",
        "sections": [
          "04-classification-tripartite",
          "05-peines-de-reference",
          "06-role-classification"
        ]
      },
      {
        "slug": "classification-nature",
        "order": 3,
        "title": "La classification selon la nature",
        "sections": [
          "07-droit-commun-derogatoire",
          "08-definition-infraction-politique",
          "09-regime-infraction-politique",
          "10-infraction-de-presse",
          "11-despecialisation-presse",
          "12-infraction-militaire"
        ]
      },
      {
        "slug": "qualification-infraction",
        "order": 4,
        "title": "La qualification et le cumul",
        "sections": [
          "13-qualification-penale",
          "14-concours-reel-ideal",
          "15-regle-unicite",
          "16-qualifications-incompatibles",
          "17-qualifications-compatibles",
          "18-choix-et-revirement-2021",
          "19-exceptions-cumul"
        ]
      }
    ]
  },
  {
    "slug": "m6-elements-constitutifs",
    "order": 6,
    "title": "Les éléments constitutifs de l'infraction",
    "subtitle": "Acte, résultat, tentative, intention et faute",
    "description": "L'élément matériel de l'infraction, de l'iter criminis aux infractions de commission, d'omission, simples, complexes, instantanées et continues, le résultat et la tentative punissable, puis l'élément moral : intention, dols, erreur de fait, fautes non intentionnelles simples et qualifiées. Partie 2, titre 2, d'après la 2e prise de notes.",
    "icon": "Fingerprint",
    "chapters": [
      {
        "slug": "element-materiel-acte",
        "order": 1,
        "title": "L'élément matériel : l'acte",
        "sections": [
          "01-iter-criminis",
          "02-infraction-commission",
          "03-infraction-omission",
          "04-infraction-simple-complexe",
          "05-infraction-instantanee-continue"
        ]
      },
      {
        "slug": "resultat-tentative",
        "order": 2,
        "title": "Le résultat : consommation et tentative",
        "sections": [
          "06-resultat-legal",
          "07-tentative-domaine-repression",
          "08-commencement-execution",
          "09-desistement-volontaire",
          "10-tentative-impossible",
          "11-infraction-lesion",
          "12-infraction-prevention"
        ]
      },
      {
        "slug": "element-moral",
        "order": 3,
        "title": "L'élément moral",
        "sections": [
          "13-culpabilite-intention",
          "14-dol-general-special",
          "15-intentions-intermediaires",
          "16-preuve-intention-erreur",
          "17-faute-simple",
          "18-fautes-qualifiees"
        ]
      }
    ]
  }
]
