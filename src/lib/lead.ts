import { z } from "zod";

export const SPEND_BANDS = ["Under $1k", "$1k to $5k", "$5k to $25k", "$25k to $100k", "Over $100k"] as const;
export const PUBLIC_ID = /^[A-Za-z0-9_-]{10}$/;
const text = z.string().trim().max(100);

export const LeadSchema = z.object({
  publicId: z.string().regex(PUBLIC_ID),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address.")),
  company: text.optional(), role: text.optional(), spend: z.enum(SPEND_BANDS).optional(),
  wantsCall: z.boolean().optional(), wantsAlerts: z.boolean().optional(),
  website: z.string().max(0).optional(), // honeypot: real visitors never fill this in
});
