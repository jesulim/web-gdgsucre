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
  logoTreatment: SponsorLogoTreatment
  stageBgClass?: string
  imgScaleClass?: string
  darkImgScaleClass?: string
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
    note: "Impulso a la innovación, mentoría y emprendimiento tecnológico.",
    url: "https://fundacion-napp.org/",
  },
  {
    id: "10minds",
    name: "10Minds",
    logo: tenMindsLogo,
    logoTreatment: "adaptive",
    note: "Formación y comunidad aliada en eventos anuales de Sucre.",
    url: "https://10minds.org/",
  },
  {
    id: "meru",
    name: "Meru",
    logo: meruLogo,
    logoTreatment: "monochrome-dark",
    note: "Tu cuenta global en dólares.",
    url: "https://getmeru.com/",
  },
  {
    id: "jetbrains",
    name: "JetBrains",
    logo: jetbrainsLogo,
    logoTreatment: "adaptive",
    note: "Herramientas para desarrolladores.",
    url: "https://www.jetbrains.com/",
  },
  {
    id: "digital-harbor",
    name: "Digital Harbor",
    logo: dhLogo,
    logoTreatment: "monochrome-dark",
    note: "Conecta talento boliviano con proyectos globales.",
    url: "https://digitalharborbolivia.com/",
  },
  {
    id: "helvetas",
    name: "Helvetas Bolivia",
    logo: helvetasLogo,
    logoTreatment: "light-stage",
    note: "Cooperación y desarrollo sostenible.",
    url: "https://www.helvetas.org/es/bolivia",
  },
  {
    id: "vaquita",
    name: "Vaquita",
    logo: vaquitaLogo,
    logoTreatment: "adaptive",
    imgScaleClass: "scale-125",
    note: "Ahorra y gana intereses en dólares digitales.",
    url: "https://www.vaquita.fi/",
  },
  {
    id: "dro-bots",
    name: "Dro-bots",
    logo: droBotsLogo,
    logoTreatment: "light-stage",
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
    note: "Corporación Cibernética Americana · Formación técnica.",
    url: "https://sucre.cca.edu.bo/",
  },
  {
    id: "salvietti",
    name: "Salvietti",
    logo: salviettiLogo,
    logoTreatment: "adaptive",
    imgScaleClass: "scale-135",
    note: "Sabor boliviano desde 1920.",
    url: "https://www.facebook.com/salvietti.oficial",
  },
  {
    id: "nible",
    name: "Nible",
    logo: nibleLogo,
    darkLogo: nibleDarkLogo,
    logoTreatment: "theme-pair",
    note: "Agenda y reservas para negocios en Bolivia.",
    url: "https://www.nible.pro/",
  },
  {
    id: "sib-chuquisaca",
    name: "S.I.B. Chuquisaca",
    logo: sibLogo,
    logoTreatment: "light-stage",
    note: "Sociedad de Ingenieros de Bolivia · Departamental Chuquisaca.",
  },
  {
    id: "delve",
    name: "Delve",
    logo: delveLogo,
    logoTreatment: "monochrome-dark",
    note: "Formación en tecnologías emergentes.",
    url: "https://delveedu.com/",
  },
  {
    id: "jala-university",
    name: "Jala University",
    logo: jalauLogo,
    logoTreatment: "light-stage",
    imgScaleClass: "scale-115",
    note: "Formación universitaria en ingeniería de software.",
    url: "https://jala.edu/es/",
  },
  {
    id: "ismo",
    name: "ISMO",
    logo: ismoLogo,
    logoTreatment: "brand-tile",
    note: "Impresión y modelado 3D.",
    url: "https://www.facebook.com/ismo.3D/",
  },
  {
    id: "education-usa",
    name: "EducationUSA Bolivia",
    logo: educationUsaLogo,
    logoTreatment: "light-stage",
    note: "Orientación académica y becas internacionales.",
    url: "https://www.facebook.com/EducationUSABolivia",
  },
  {
    id: "cba-sucre",
    name: "CBA Sucre",
    logo: cbaLogo,
    logoTreatment: "brand-tile",
    stageBgClass: "bg-[#f6f6f6]",
    note: "Centro Boliviano Americano · Educación, cultura e intercambio.",
    url: "https://www.facebook.com/CBAFanPage/",
  },
  {
    id: "itera",
    name: "Itera",
    logo: iteraLogo,
    logoTreatment: "dark-stage",
    imgScaleClass: "scale-135",
    note: "Consultoría y desarrollo de soluciones digitales.",
    url: "https://www.facebook.com/profile.php?id=100063753325772",
  },
  {
    id: "sistema-emprendedor",
    name: "Sistema Emprendedor Sucre",
    logo: sistemaEmprendedorLogo,
    logoTreatment: "light-stage",
    note: "Red de impulso emprendedor en Sucre.",
    url: "https://sistema-emprendedor-sucre.web.app/",
  },
  {
    id: "facultad-economia-usfx",
    name: "Facultad de Ciencias Económicas y Empresariales",
    logo: facultadEconomiaLogo,
    logoTreatment: "adaptive",
    note: "Alianza académica y auditorios junto a la USFX.",
    url: "https://economicas.usfx.bo/",
  },
  {
    id: "unosquare",
    name: "Unosquare",
    logo: unosquareLogo,
    logoTreatment: "brand-tile",
    note: "Desarrollo de software nearshore.",
    url: "https://www.unosquare.com/",
  },
  {
    id: "cisich",
    name: "CISICH",
    logo: cisichLogo,
    logoTreatment: "light-stage",
    note: "Colegio de Ingenieros de Sistemas e Informática de Chuquisaca.",
  },
  {
    id: "sarita-sport",
    name: "Sarita Sport",
    logo: saritaSportLogo,
    logoTreatment: "light-stage",
    note: "Indumentaria deportiva.",
  },
  {
    id: "it-group",
    name: "ITGroup Systems",
    logo: itGroupLogo,
    logoTreatment: "light-stage",
    note: "Integración tecnológica y sistemas empresariales.",
    url: "https://www.facebook.com/ITGroupSystems/",
  },
  {
    id: "xyz",
    name: "XYZ Sonido e Iluminación",
    logo: xyzLogo,
    logoTreatment: "brand-tile",
    stageBgClass: "bg-[#020329]",
    note: "Audio profesional e iluminación escénica.",
    url: "https://www.facebook.com/profile.php?id=100057052885906&mibextid=ZbWKwL",
  },
  {
    id: "magisterio-rural",
    name: "Cooperativa Magisterio Rural",
    logo: magisterioRuralLogo,
    logoTreatment: "brand-tile",
    note: "Cooperativa de Ahorro y Crédito Abierta de Chuquisaca.",
    url: "https://www.facebook.com/CMRChuq/",
  },
]

export const AUDIENCE = [
  {
    label: "Estudiantes",
    percentage: 57,
    barColorClass: "bg-blue-500",
    dotClass: "bg-blue-500",
  },
  {
    label: "Profesionales",
    percentage: 32,
    barColorClass: "bg-red-500",
    dotClass: "bg-red-500",
  },
  {
    label: "Emprendedores",
    percentage: 7,
    barColorClass: "bg-yellow-600",
    dotClass: "bg-yellow-600",
  },
  {
    label: "Docentes y otros perfiles",
    percentage: 4,
    barColorClass: "bg-green-500",
    dotClass: "bg-green-500",
  },
]
