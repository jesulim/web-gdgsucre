import { describe, expect, it } from "bun:test"
import fs from "node:fs"
import path from "node:path"

import {
  ALL_SPONSOR_ASSET_MODULES,
  AUDIENCE_SEGMENTS,
  CONTRIBUTION_MODALITIES,
  INSTITUTIONAL_CONTACT,
  SPONSORS,
} from "./sponsors"

const SPONSOR_TEMPLATE_FILES = [
  path.resolve(import.meta.dir, "../../pages/sponsors.astro"),
  path.resolve(import.meta.dir, "../../pages/landing.astro"),
  path.resolve(import.meta.dir, "../../components/landing/SponsorsSection.astro"),
  path.resolve(import.meta.dir, "../../components/sponsors/BrochureButton.astro"),
  path.resolve(import.meta.dir, "../../components/sponsors/SponsorCtaLink.astro"),
  path.resolve(import.meta.dir, "../../components/sponsors/SponsorSectionIntro.astro"),
  path.resolve(import.meta.dir, "../../components/sponsors/SponsorsHero.astro"),
  path.resolve(import.meta.dir, "../../components/sponsors/AnnualImpactSection.astro"),
  path.resolve(import.meta.dir, "../../components/sponsors/WhySponsorSection.astro"),
  path.resolve(import.meta.dir, "../../components/sponsors/HowToSupportSection.astro"),
  path.resolve(import.meta.dir, "../../components/sponsors/SponsorLogo.astro"),
  path.resolve(import.meta.dir, "../../components/sponsors/SponsorCard.astro"),
  path.resolve(import.meta.dir, "../../components/sponsors/SponsorsMasonry.astro"),
  path.resolve(import.meta.dir, "../../components/sponsors/SponsorsContactSection.astro"),
]

describe("Sponsors catalog & institutional data", () => {
  it("imports and wires every image asset in src/assets/sponsors", () => {
    const sponsorsDir = path.resolve(import.meta.dir, "../../assets/sponsors")
    const filesOnDisk = fs
      .readdirSync(sponsorsDir)
      .filter(file => !file.startsWith("."))
      .sort()

    expect(filesOnDisk.length).toBe(30)
    expect(ALL_SPONSOR_ASSET_MODULES).toHaveLength(filesOnDisk.length)

    const sourceText = fs.readFileSync(path.resolve(import.meta.dir, "./sponsors.ts"), "utf-8")
    for (const file of filesOnDisk) {
      expect(sourceText).toContain(`@/assets/sponsors/${file}`)
    }

    const usedInSponsors = new Set<unknown>()
    for (const sponsor of SPONSORS) {
      usedInSponsors.add(sponsor.logo)
      if (sponsor.darkLogo) usedInSponsors.add(sponsor.darkLogo)
      if (sponsor.emblem) usedInSponsors.add(sponsor.emblem)
    }

    for (const assetModule of ALL_SPONSOR_ASSET_MODULES) {
      expect(usedInSponsors.has(assetModule)).toBe(true)
    }
  })

  it("defines 26 unique sponsors with valid metadata and dark-mode variants", () => {
    expect(SPONSORS).toHaveLength(26)

    const ids = new Set<string>()

    for (const sponsor of SPONSORS) {
      expect(sponsor.id.trim().length).toBeGreaterThan(0)
      expect(ids.has(sponsor.id)).toBe(false)
      ids.add(sponsor.id)

      expect(sponsor.name.trim().length).toBeGreaterThan(0)
      expect(sponsor.note.trim().length).toBeGreaterThan(0)
      expect(["compact", "regular", "featured"]).toContain(sponsor.masonrySize)

      if (sponsor.logoTreatment === "theme-pair") {
        expect(sponsor.darkLogo).toBeDefined()
      }

      if (sponsor.url !== undefined) {
        expect(sponsor.url).toMatch(/^https?:\/\//)
      }
    }
  })

  it("has valid demographic percentages totaling 100%", () => {
    const total = AUDIENCE_SEGMENTS.reduce((sum, segment) => sum + segment.percentage, 0)
    expect(total).toBe(100)
    expect(CONTRIBUTION_MODALITIES).toHaveLength(3)
  })

  it("keeps contact channels strictly institutional across data and templates", () => {
    expect(INSTITUTIONAL_CONTACT.email).toBe("gdgsucre@gmail.com")
    expect(INSTITUTIONAL_CONTACT.emailHref).toContain("mailto:gdgsucre@gmail.com")

    const combined = [
      JSON.stringify(INSTITUTIONAL_CONTACT),
      ...SPONSOR_TEMPLATE_FILES.map(file => fs.readFileSync(file, "utf-8")),
    ]
      .join("\n")
      .toLowerCase()

    expect(combined).not.toContain("sebastian")
    expect(combined).not.toContain("68636646")
    expect(combined).not.toContain("wa.me")
    expect(combined).not.toContain("whatsapp")
  })

  it("renders disabled brochure actions and category-free masonry cards without filters", () => {
    const brochureButton = fs.readFileSync(
      path.resolve(import.meta.dir, "../../components/sponsors/BrochureButton.astro"),
      "utf-8"
    )
    const sponsorCard = fs.readFileSync(
      path.resolve(import.meta.dir, "../../components/sponsors/SponsorCard.astro"),
      "utf-8"
    )
    const masonry = fs.readFileSync(
      path.resolve(import.meta.dir, "../../components/sponsors/SponsorsMasonry.astro"),
      "utf-8"
    )

    expect(brochureButton).toContain("disabled")
    expect(brochureButton).toContain("Próximamente")
    expect(brochureButton).not.toContain("surface?:")
    expect(sponsorCard).toContain("decorative={true}")
    expect(sponsorCard).not.toContain("sponsor.category")
    expect(sponsorCard).not.toContain("SPONSOR_CATEGORY_META")
    expect(masonry).not.toContain("data-filter-all")
    expect(masonry).not.toContain("data-filter-category")
    expect(masonry).not.toContain("selectedCategories")
    expect(masonry).not.toContain("SPONSOR_CATEGORY_META")
  })

  it("keeps sponsors section markup accessible and free of unused imports or classes", () => {
    const hero = fs.readFileSync(
      path.resolve(import.meta.dir, "../../components/sponsors/SponsorsHero.astro"),
      "utf-8"
    )
    const impact = fs.readFileSync(
      path.resolve(import.meta.dir, "../../components/sponsors/AnnualImpactSection.astro"),
      "utf-8"
    )
    const whySponsor = fs.readFileSync(
      path.resolve(import.meta.dir, "../../components/sponsors/WhySponsorSection.astro"),
      "utf-8"
    )
    const howToSupport = fs.readFileSync(
      path.resolve(import.meta.dir, "../../components/sponsors/HowToSupportSection.astro"),
      "utf-8"
    )
    const contact = fs.readFileSync(
      path.resolve(import.meta.dir, "../../components/sponsors/SponsorsContactSection.astro"),
      "utf-8"
    )
    const sponsorsData = fs.readFileSync(path.resolve(import.meta.dir, "./sponsors.ts"), "utf-8")

    expect(hero).toContain('<aside\n    aria-label="Resumen de impacto de GDG Sucre"')
    expect(impact).not.toContain("TECH_TOPICS")
    expect(whySponsor).not.toContain("text-s ")
    expect(whySponsor).toContain("<h3")
    expect(howToSupport).not.toContain("BRAND_DELIVERABLES")
    expect(contact).not.toContain("lg:col-span-7")
    expect(sponsorsData).not.toContain("TECH_TOPICS")
    expect(sponsorsData).not.toContain("BRAND_DELIVERABLES")
    expect(sponsorsData).not.toContain("SPONSOR_CATEGORY_META")
    expect(sponsorsData).not.toContain("FEATURED_SPONSORS")
  })

  it("aligns sponsors page templates with the general landing theme tokens", () => {
    const sponsorsPage = fs.readFileSync(
      path.resolve(import.meta.dir, "../../pages/sponsors.astro"),
      "utf-8"
    )
    const sponsorsComponentFiles = fs
      .readdirSync(path.resolve(import.meta.dir, "../../components/sponsors"))
      .filter(file => file.endsWith(".astro"))
      .map(file =>
        fs.readFileSync(path.resolve(import.meta.dir, "../../components/sponsors", file), "utf-8")
      )

    expect(sponsorsPage).toContain("@/components/landing/Header.astro")
    expect(sponsorsPage).toContain("@/components/landing/Footer.astro")

    const forbiddenLandingDriftTokens = [
      "text-io-",
      "bg-io-",
      "border-io-",
      "#18191e",
      "#1b1c21",
      "#202127",
      "#14151a",
      "rounded-2xl",
      "rounded-3xl",
      "shadow-lg",
    ]

    for (const content of sponsorsComponentFiles) {
      for (const token of forbiddenLandingDriftTokens) {
        expect(content).not.toContain(token)
      }
    }
  })

  it("renders an accessible auto-rotating sponsor carousel for all sponsors and join CTA on the landing section", () => {
    const sponsorsSection = fs.readFileSync(
      path.resolve(import.meta.dir, "../../components/landing/SponsorsSection.astro"),
      "utf-8"
    )

    expect(sponsorsSection).toContain('aria-roledescription="carousel"')
    expect(sponsorsSection).toContain('aria-roledescription="slide"')
    expect(sponsorsSection).toContain("SPONSORS.map")
    expect(sponsorsSection).toContain("SPONSORS.slice(0, -3)")
    expect(sponsorsSection).toContain("data-sponsor-markers-track")
    expect(sponsorsSection).toContain("data-bullet-distance")
    expect(sponsorsSection).not.toContain("FEATURED_SPONSORS")
    expect(sponsorsSection).toContain("AUTO_INTERVAL_MS = 3000")
    expect(sponsorsSection).toContain("data-sponsor-carousel-prev")
    expect(sponsorsSection).toContain("data-sponsor-carousel-next")
    expect(sponsorsSection).not.toContain("data-sponsor-carousel-toggle")
    expect(sponsorsSection).toContain("Únete como Sponsor")
  })
})
