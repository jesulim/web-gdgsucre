import { type JSX, useState } from "react"

import People from "@/assets/landing/people.avif"
import Talks from "@/assets/landing/talks.avif"
import Workshop from "@/assets/landing/workshop.avif"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const items: Record<string, { trigger: string; image: JSX.Element; content: JSX.Element }> = {
  what: {
    trigger: "¿Qué encontrarás?",
    image: (
      <img
        src={Talks.src}
        alt="Charlas y talleres"
        fetchPriority="high"
        loading="eager"
        decoding="auto"
        width="1293"
        height="728"
      />
    ),
    content: (
      <p className="text-base">
        Accede a charlas, talleres y actividades para mantenerte al día con las últimas tendencias
        en tecnología.
      </p>
    ),
  },
  who: {
    trigger: "¿Quién puede ser parte?",
    image: (
      <img
        src={People.src}
        alt="Integrantes"
        width="1283"
        height="723"
        loading="eager"
        decoding="async"
      />
    ),
    content: (
      <p className="text-base">
        GDG está abierto a cualquier persona interesada en la tecnología, no necesitas experiencia
        previa para participar.
      </p>
    ),
  },
  why: {
    trigger: "¿Por qué unirte?",
    image: (
      <img
        src={Workshop.src}
        alt="Talleres"
        width="1600"
        height="900"
        loading="lazy"
        decoding="async"
      />
    ),
    content: (
      <p className="text-base">
        Aprender en comunidad es más efectivo, tu crecimiento profesional puede comenzar aquí.
      </p>
    ),
  },
}

export default function InfoAccordion() {
  const [section, setSection] = useState<string>("what")

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 -mx-4 border-y-2 border-off-white">
      {items[section].image}

      <Accordion
        type="single"
        className="sm:border-l-2 border-off-white"
        defaultValue="what"
        onValueChange={setSection}
      >
        {Object.entries(items).map(([section, item]) => (
          <AccordionItem
            key={section}
            value={section}
            className="border-b-2 px-4 last:border-b-0 border-off-white"
          >
            <AccordionTrigger className="font-normal font-monospase uppercase">
              {item.trigger}
            </AccordionTrigger>
            <AccordionContent>{item.content}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}
