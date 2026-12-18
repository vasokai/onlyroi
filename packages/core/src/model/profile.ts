import { z } from 'zod';
import { isPhotoKey } from '../photo/photo-rules';
import { isAvatarId } from './avatars';
import { EMPTY_SOCIALS } from './empty-profile';
import { socialsSchema } from './socials';
import { COUNTRY_CODES } from './countries';
import { MAX_METHODS, TRADER_STYLES, TRADING_METHODS } from './trading';

export const USERNAME_LENGTH = { min: 3, max: 20 } as const;

// Names that would read as the product itself or as a page of the site.
const RESERVED: readonly string[] = [
  'admin',
  'administrator',
  'support',
  'help',
  'onlyroi',
  'only_roi',
  'official',
  'staff',
  'team',
  'root',
  'system',
  'api',
  'www',
  'app',
  'login',
  'signin',
  'signup',
  'register',
  'settings',
  'dashboard',
  'profile',
  'about',
  'terms',
  'privacy',
  'null',
  'undefined',
  'me',
];

/** Lower case, so two names can never differ only by capitals. */
export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(USERNAME_LENGTH.min)
  .max(USERNAME_LENGTH.max)
  .regex(/^[a-z0-9_]+$/)
  .refine((name) => !RESERVED.includes(name));

const styleSchema = z.enum(TRADER_STYLES).nullable();
/** Each method once, and only a few of them. */
const methodsSchema = z
  .array(z.enum(TRADING_METHODS))
  .max(MAX_METHODS)
  .refine((methods) => new Set(methods).size === methods.length);

/** One of the ready-made pictures, by name. */
const avatarSchema = z.string().refine(isAvatarId);

export const profileSchema = z.object({
  /** `null` until the user has chosen one. */
  username: usernameSchema.nullable(),
  country: z.enum(COUNTRY_CODES).nullable(),
  /** The chosen picture, or `null` for the initial of the username. */
  avatar: avatarSchema.nullable(),
  /** Their own photo, which shows in place of the picture; changed through its own route, not with the rest. */
  photo: z.string().refine(isPhotoKey).nullable(),
  /** How they trade, in their own choice of words from a fixed list. */
  style: styleSchema,
  methods: methodsSchema,
  /** Their handles elsewhere, by network; the links are built from them, never stored. */
  socials: socialsSchema,
});

export type Profile = z.infer<typeof profileSchema>;

/** What the owner may change. */
export const profileEditSchema = z.object({
  username: usernameSchema,
  country: z.enum(COUNTRY_CODES).nullable(),
  avatar: avatarSchema.nullable(),
  // Absent from a client written before these existed, which leaves them unset.
  style: styleSchema.default(null),
  methods: methodsSchema.default([]),
  socials: socialsSchema.default(EMPTY_SOCIALS),
});

export type ProfileEdit = z.infer<typeof profileEditSchema>;

export type ProfileSaveResult = { ok: true; profile: Profile } | { ok: false; error: 'invalid' };

/** A photo hangs on a profile, so there must be a saved one first; anything else refused is the file itself. */
export type PhotoSaveResult = { ok: true; profile: Profile } | { ok: false; error: 'no_profile' | 'refused' };
