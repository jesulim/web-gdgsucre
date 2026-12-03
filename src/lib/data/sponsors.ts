import type { ImageMetadata } from "astro"

import tenMindsLogo from "@/assets/sponsors/10minds.webp"
import cisichLogo from "@/assets/sponsors/CISISH.webp"
import cbaLogo from "@/assets/sponsors/cba.webp"
import ccaLogo from "@/assets/sponsors/cca.webp"
import ccaDarkLogo from "@/assets/sponsors/cca2.webp"
import delveLogo from "@/assets/sponsors/delve.webp"
import dhLogo from "@/assets/sponsors/dh.webp"
import droBotsLogo from "@/assets/sponsors/dro-bots.webp"
import educationUsaLogo from "@/assets/sponsors/education_usa.webp"
import facultadEconomiaLogo from "@/assets/sponsors/facultad-economia.webp"
import helvetasLogo from "@/assets/sponsors/helvetas.webp"
import ismoLogo from "@/assets/sponsors/ISMO.webp"
import itGroupLogo from "@/assets/sponsors/it-group.webp"
import iteraLogo from "@/assets/sponsors/itera.webp"
import jalauLogo from "@/assets/sponsors/jalau.webp"
import jetbrainsLogo from "@/assets/sponsors/jetbrains.webp"
import nibleLogo from "@/assets/sponsors/logo-nible-dark.webp"
import nibleDarkLogo from "@/assets/sponsors/logo-nible-light.webp"
import nibleEmblemLogo from "@/assets/sponsors/logo-nible-N-dark.webp"
import meruLogo from "@/assets/sponsors/Meru.webp"
import magisterioRuralLogo from "@/assets/sponsors/magisterio-rural.webp"
import nappLogo from "@/assets/sponsors/napp.webp"
import nappDarkLogo from "@/assets/sponsors/napp-dark.webp"
import saritaSportLogo from "@/assets/sponsors/SaritaSport.webp"
import sibLogo from "@/assets/sponsors/SIB.webp"
import salviettiLogo from "@/assets/sponsors/salvietti.webp"
import sistemaEmprendedorLogo from "@/assets/sponsors/sistema_emprendedor.webp"
import unosquareLogo from "@/assets/sponsors/unosquare.webp"
import vaquitaLogo from "@/assets/sponsors/vaquita-logo.webp"
import xyzLogo from "@/assets/sponsors/xyz.webp"

export type SponsorMasonrySize = "compact" | "regular" | "featured"

export type SponsorLogoTreatment =
  | "theme-pair"
  | "monochrome-dark"
  | "dark-stage"
  | "light-stage"
  | "brand-tile"
  | "adaptive"

export interface SponsorItem {
  id: string
  name: string
  logo: ImageMetadata
  darkLogo?: ImageMetadata
  emblem?: ImageMetadata
  logoTreatment: SponsorLogoTreatment
  stageBgClass?: string
  imgScaleClass?: string
  darkImgScaleClass?: string
  masonrySize: SponsorMasonrySize
  note: string
  url?: string
}

export const ALL_SPONSOR_ASSET_MODULES: readonly ImageMetadata[] = [
  tenMindsLogo,
  cisichLogo,
  ismoLogo,
  meruLogo,
  sibLogo,
  saritaSportLogo,
  cbaLogo,
  ccaLogo,
  ccaDarkLogo,
  delveLogo,
  dhLogo,
  droBotsLogo,
  educationUsaLogo,
  facultadEconomiaLogo,
  helvetasLogo,
  itGroupLogo,
  iteraLogo,
  jalauLogo,
  jetbrainsLogo,
  nibleEmblemLogo,
  nibleLogo,
  nibleDarkLogo,
  magisterioRuralLogo,
  nappDarkLogo,
  nappLogo,
  salviettiLogo,
  sistemaEmprendedorLogo,
  unosquareLogo,
  vaquitaLogo,
  xyzLogo,
]

export const SPONSORS: SponsorItem[] = [
  {
    id: "napp",
    name: "Fundación NAPP",
    logo: nappLogo,
    darkLogo: nappDarkLogo,
    logoTreatment: "theme-pair",
    imgScaleClass: "scale-120",
    masonrySize: "featured",
    note: "Impulso a la innovación, mentoría y emprendimiento tecnológico.",
    url: "https://fundacion-napp.org/",
  },
  {
    id: "10minds",
    name: "10MINDS",
    logo: tenMindsLogo,
    logoTreatment: "adaptive",
    masonrySize: "regular",
    note: "Formación y comunidad aliada en eventos anuales de Sucre.",
    url: "https://10minds.org/",
  },
  {
    id: "jetbrains",
    name: "JetBrains",
    logo: jetbrainsLogo,
    logoTreatment: "adaptive",
    masonrySize: "compact",
    note: "Herramientas y licencias para desarrolladores.",
    url: "https://www.jetbrains.com/",
  },
  {
    id: "meru",
    name: "Meru",
    logo: meruLogo,
    logoTreatment: "monochrome-dark",
    masonrySize: "regular",
    note: "Respaldo al ecosistema técnico en Sucre.",
  },
  {
    id: "digital-harbor",
    name: "Digital Harbor",
    logo: dhLogo,
    logoTreatment: "monochrome-dark",
    masonrySize: "featured",
    note: "Ingeniería de software conectando talento boliviano con proyectos globales.",
    url: "https://digitalharborbolivia.com/",
  },
  {
    id: "helvetas",
    name: "Helvetas Bolivia",
    logo: helvetasLogo,
    logoTreatment: "light-stage",
    masonrySize: "compact",
    note: "Cooperación y desarrollo sostenible.",
    url: "https://www.helvetas.org/es/bolivia",
  },
  {
    id: "vaquita",
    name: "Vaquita",
    logo: vaquitaLogo,
    logoTreatment: "adaptive",
    imgScaleClass: "scale-125",
    masonrySize: "featured",
    note: "Soluciones financieras y pagos digitales para la comunidad.",
  },
  {
    id: "dro-bots",
    name: "Dro-bots",
    logo: droBotsLogo,
    logoTreatment: "light-stage",
    masonrySize: "compact",
    note: "Robótica, drones y electrónica educativa.",
    url: "https://www.facebook.com/profile.php?id=100083024454287",
  },
  {
    id: "cca",
    name: "CCA Instituto Técnico",
    logo: ccaLogo,
    darkLogo: ccaDarkLogo,
    logoTreatment: "theme-pair",
    imgScaleClass: "scale-140",
    darkImgScaleClass: "scale-140",
    masonrySize: "regular",
    note: "Corporación Cibernética Americana · Formación técnica.",
  },
  {
    id: "salvietti",
    name: "Salvietti",
    logo: salviettiLogo,
    logoTreatment: "adaptive",
    imgScaleClass: "scale-135",
    masonrySize: "compact",
    note: "Acompañamiento en jornadas de comunidad.",
    url: "https://www.facebook.com/salvietti.oficial",
  },
  {
    id: "nible",
    name: "Nible",
    logo: nibleLogo,
    darkLogo: nibleDarkLogo,
    emblem: nibleEmblemLogo,
    logoTreatment: "theme-pair",
    masonrySize: "featured",
    note: "Diseño de producto digital y desarrollo tecnológico.",
  },
  {
    id: "sib-chuquisaca",
    name: "S.I.B. Chuquisaca",
    logo: sibLogo,
    logoTreatment: "light-stage",
    masonrySize: "regular",
    note: "Sociedad de Ingenieros de Bolivia · Departamental Chuquisaca.",
  },
  {
    id: "delve",
    name: "Delve",
    logo: delveLogo,
    logoTreatment: "monochrome-dark",
    masonrySize: "compact",
    note: "Tecnología e innovación educativa.",
    url: "https://delveedu.com/",
  },
  {
    id: "jala-university",
    name: "Jala University",
    logo: jalauLogo,
    logoTreatment: "light-stage",
    imgScaleClass: "scale-115",
    masonrySize: "featured",
    note: "Formación universitaria especializada en ingeniería de software.",
  },
  {
    id: "ismo",
    name: "ISMO",
    logo: ismoLogo,
    logoTreatment: "brand-tile",
    masonrySize: "regular",
    note: "Manufactura e ingeniería con presencia regional.",
  },
  {
    id: "education-usa",
    name: "EducationUSA Bolivia",
    logo: educationUsaLogo,
    logoTreatment: "light-stage",
    masonrySize: "compact",
    note: "Orientación académica y becas internacionales.",
    url: "https://www.facebook.com/EducationUSABolivia",
  },
  {
    id: "cba-sucre",
    name: "CBA Sucre",
    logo: cbaLogo,
    logoTreatment: "brand-tile",
    stageBgClass: "bg-[#f6f6f6]",
    masonrySize: "featured",
    note: "Centro Boliviano Americano · Educación, cultura e intercambio.",
    url: "https://www.facebook.com/CBAFanPage/",
  },
  {
    id: "itera",
    name: "iTera Soluciones Digitales",
    logo: iteraLogo,
    logoTreatment: "dark-stage",
    imgScaleClass: "scale-135",
    masonrySize: "regular",
    note: "Consultoría y desarrollo de soluciones digitales.",
    url: "https://www.facebook.com/profile.php?id=100063753325772",
  },
  {
    id: "sistema-emprendedor",
    name: "Sistema Emprendedor Sucre",
    logo: sistemaEmprendedorLogo,
    logoTreatment: "light-stage",
    masonrySize: "compact",
    note: "Red de impulso emprendedor en Sucre.",
    url: "https://sistema-emprendedor-sucre.web.app/",
  },
  {
    id: "facultad-economia-usfx",
    name: "Facultad de Ciencias Económicas y Empresariales (USFX)",
    logo: facultadEconomiaLogo,
    logoTreatment: "adaptive",
    masonrySize: "featured",
    note: "Alianza académica y auditorios junto a la USFX.",
    url: "https://economicas.usfx.bo/",
  },
  {
    id: "unosquare",
    name: "Unosquare",
    logo: unosquareLogo,
    logoTreatment: "brand-tile",
    masonrySize: "regular",
    note: "Desarrollo de software y talento en ingeniería.",
    url: "https://www.unosquare.com/",
  },
  {
    id: "cisich",
    name: "CISICH",
    logo: cisichLogo,
    logoTreatment: "light-stage",
    masonrySize: "regular",
    note: "Colegio de Ingenieros de Sistemas e Informática de Chuquisaca.",
  },
  {
    id: "sarita-sport",
    name: "Sarita Sport",
    logo: saritaSportLogo,
    logoTreatment: "light-stage",
    masonrySize: "compact",
    note: "Indumentaria deportiva para eventos comunitarios.",
  },
  {
    id: "magisterio-rural",
    name: "Cooperativa Magisterio Rural",
    logo: magisterioRuralLogo,
    logoTreatment: "brand-tile",
    masonrySize: "featured",
    note: "Cooperativa de Ahorro y Crédito Abierta de Chuquisaca.",
    url: "https://www.facebook.com/CMRChuq/",
  },
  {
    id: "it-group",
    name: "ITGroup Systems",
    logo: itGroupLogo,
    logoTreatment: "light-stage",
    masonrySize: "regular",
    note: "Integración tecnológica y sistemas empresariales.",
    url: "https://www.facebook.com/ITGroupSystems/",
  },
  {
    id: "xyz",
    name: "XYZ Sonido e Iluminación",
    logo: xyzLogo,
    logoTreatment: "brand-tile",
    stageBgClass: "bg-[#020329]",
    masonrySize: "regular",
    note: "Audio profesional, pantallas LED e iluminación escénica.",
    url: "https://www.facebook.com/profile.php?id=100057052885906&mibextid=ZbWKwL",
  },
]

export const INSTITUTIONAL_CONTACT = {
  email: "gdgsucre@gmail.com",
  emailHref:
    "mailto:gdgsucre@gmail.com?subject=%5BSponsor%20GDG%20Sucre%5D%20Consulta%20de%20patrocinio",
} as const

export const ANNUAL_MILESTONES = [
  {
    title: "Build with AI",
    metric: "167+ asistentes",
    accentColorClass: "bg-blue-500",
    description:
      "Talleres prácticos de desarrollo y prototipado con modelos de Inteligencia Artificial y Gemini.",
  },
  {
    title: "Google I/O Extended",
    metric: "219+ asistentes",
    accentColorClass: "bg-red-500",
    description:
      "Novedades oficiales de Google con charlas técnicas y +951 reproducciones en transmisión online.",
  },
  {
    title: "DevFest Sucre",
    metric: "+200 asistentes",
    accentColorClass: "bg-yellow-600",
    description:
      "Nuestro encuentro tecnológico anual insignia con speakers locales, nacionales e internacionales.",
  },
  {
    title: "Comunidad todo el año",
    metric: "Agenda abierta continua",
    accentColorClass: "bg-green-500",
    description:
      "Meetups, sesiones prácticas y difusión permanente del ecosistema local en calendario.gdgsucre.com.",
  },
] as const

export const REACH_METRICS = [
  {
    value: "386+",
    label: "Asistentes presenciales en eventos insignia",
    accentClass: "text-blue-600 dark:text-blue-halftone",
  },
  {
    value: "31.200+",
    label: "Personas alcanzadas en campañas digitales",
    accentClass: "text-green-700 dark:text-green-halftone",
  },
  {
    value: "71.724+",
    label: "Visualizaciones totales en redes sociales",
    accentClass: "text-yellow-700 dark:text-yellow-halftone",
  },
  {
    value: "951+",
    label: "Reproducciones online en transmisiones técnicas",
    accentClass: "text-red-600 dark:text-red-halftone",
  },
] as const

export const STRATEGIC_PILLARS = [
  {
    title: "Visibilidad de marca",
    description:
      "Presencia destacada en campañas digitales, sitio web oficial, credenciales y material gráfico de cada actividad.",
    accentBarClass: "bg-blue-500",
  },
  {
    title: "Acceso a talento tech",
    description:
      "Conexión directa con desarrolladores, diseñadores y estudiantes universitarios para pasantías, mentoría y reclutamiento.",
    accentBarClass: "bg-green-500",
  },
  {
    title: "Posicionamiento en innovación",
    description:
      "Asocia a tu empresa o institución con el aprendizaje abierto, la tecnología actual y el desarrollo regional en Bolivia.",
    accentBarClass: "bg-yellow-600",
  },
  {
    title: "Impacto real en la comunidad",
    description:
      "Tu aporte sostiene el acceso gratuito: permite financiar auditorios, equipamiento, refrigerios y talleres abiertos.",
    accentBarClass: "bg-red-500",
  },
] as const

export const AUDIENCE_SEGMENTS = [
  {
    label: "Estudiantes universitarios",
    percentage: 61,
    barColorClass: "bg-blue-500",
    dotClass: "bg-blue-500",
  },
  {
    label: "Profesionales y developers",
    percentage: 23,
    barColorClass: "bg-red-500",
    dotClass: "bg-red-500",
  },
  {
    label: "Startups y emprendedores",
    percentage: 12,
    barColorClass: "bg-yellow-600",
    dotClass: "bg-yellow-600",
  },
  {
    label: "Docentes y otros perfiles",
    percentage: 4,
    barColorClass: "bg-green-500",
    dotClass: "bg-green-500",
  },
] as const

export const CONTRIBUTION_MODALITIES = [
  {
    number: "01",
    title: "Aporte económico",
    description:
      "Respaldo directo para cubrir auditorios, refrigerios, materiales, acreditación y logística operativa de nuestros encuentros.",
    pillClass: "bg-blue-pastel text-black",
  },
  {
    number: "02",
    title: "Aporte en especie",
    description:
      "Contribución mediante refrigerios, espacios físicos, equipamiento, conectividad, souvenirs, licencias o premios para asistentes.",
    pillClass: "bg-yellow-pastel text-black",
  },
  {
    number: "03",
    title: "Oportunidades",
    description:
      "Becas de formación, cursos, certificaciones, mentorías técnicas o convocatorias de pasantías para miembros activos.",
    pillClass: "bg-green-pastel text-black",
  },
] as const
