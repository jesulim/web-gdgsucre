import { z } from "zod"

export const downloadCertificateQuerySchema = z.object({
  eventId: z.coerce.number().int().positive("eventId debe ser un entero positivo"),
  type: z.enum(["attendee", "organizer"]).default("attendee"),
})
