import { z } from "zod"

export const certificateIdSchema = z.uuid("ID de certificado inválido")

export const downloadCertificateQuerySchema = z.object({
  id: certificateIdSchema,
})
