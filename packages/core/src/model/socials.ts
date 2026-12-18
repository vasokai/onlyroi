import { z } from 'zod';
import { isSocialHandle, type SocialNetwork } from './social-links';

const handleSchema = (network: SocialNetwork) =>
  z
    .string()
    .refine((value) => isSocialHandle(network, value))
    .nullable()
    .default(null);

export const socialsSchema = z.object({
  x: handleSchema('x'),
  instagram: handleSchema('instagram'),
  youtube: handleSchema('youtube'),
  tradingview: handleSchema('tradingview'),
  discord: handleSchema('discord'),
});

export type Socials = z.infer<typeof socialsSchema>;
