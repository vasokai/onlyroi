/** Fields that could sign in as the trader, or move their money. Their values are dropped whatever they hold. */
export const SECRET_KEY =
  /pass(word|wd)?|pwd|secret|token|jwt|bearer|auth|cookie|session|\bsid\b|csrf|xsrf|nonce|salt|credential|api[-_]?key|signature|otp|2fa|mfa|\bpin\b|cvv|card|iban|swift|wallet|seed|mnemonic|private|investor/i;

/** Fields that say who the trader is. */
export const PERSONAL_KEY =
  /e-?mail|phone|mobile|(first|last|full|sur|middle|given|family|user|nick|display|owner|customer|client|trader|account)[-_ ]?name|username|handle|beneficiary|\bholder\b|[-_]holder|Holder|birth|dob|street|address|\bcity\b|_city|City|\bzip|postal|country|nationality|(^|[^a-z])ip(v[46])?([^a-z]|$)|[a-z]Ip([A-Z]|$)|passport|document|kyc|tax|\bssn\b|avatar|photo|picture|gender/i;

/** A field that holds a whole person, so nothing written inside it is trusted. */
export const PERSON_KEY =
  /^(user|profile|me|customer|client|owner|trader|person|contact|kyc|identity|personal([-_]?(info|details))?|billing([-_]?(address|details))?)$/i;

/** A field whose value is a person's name or email, which is then hidden wherever else it turns up. */
export const NAME_KEY =
  /(first|last|full|sur|middle|given|family|user|nick|display|holder|account)[-_ ]?name|username|handle|beneficiary|e-?mail/i;

/** A field that holds a moment, so a long number in it is a time and not an id. */
export const TIME_KEY =
  /time|date|timestamp|\bts\b|[-_]at$|[a-z]At$|created|updated|opened|closed|expir|start|since|until/i;

/** A field that holds money, a size or a count, so a long number in it is a figure and not an id. */
export const FIGURE_KEY =
  /balance|amount|size|equity|profit|pnl|price|fee|cost|volume|lots?$|qty|quantity|capital|deposit|limit|loss|target|drawdown|total|count|leverage|percent|rate|ratio|share|page|offset|payout|reward|commission|swap|margin|value|sum|paid|net|gross/i;

export const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Three dot-separated runs of base64, or one long run: a signed token or a key.
export const TOKEN = /^[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}$|^[A-Za-z0-9+/_=-]{40,}$/;
export const DATE =
  /^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?)?(Z|[+-]\d{2}:?\d{2})?$|^\d{1,2}[./-]\d{1,2}[./-]\d{2,4}([ T]\d{2}:\d{2}(:\d{2})?)?$/;
export const IP_ADDRESS = /^\d{1,3}(\.\d{1,3}){3}$|^[0-9a-f]*:[0-9a-f:]+$/i;
export const DECIMAL = /^-?\d+(\.\d+)?$/;
export const PHONE = /^\+?[\d\s().-]{8,}$/;
export const URL_LIKE = /^https?:\/\//i;
/** A status, a symbol or a plan's name: short, and made of words. */
export const LABEL = /^[\p{L}\p{N} _\-|./:+%()&,#$]{1,48}$/u;
/** A status as code writes it: `ACTIVE`, `two_step`, `funded`. */
export const CODE_WORD = /^[A-Z0-9_-]+$|^[a-z0-9_-]+$/;
/** A status in capitals, the only text trusted inside something about a person. */
export const CONSTANT = /^[A-Z][A-Z0-9_]+$/;
export const GRAPHQL = /^\s*(query|mutation|subscription|fragment)\b/;
/** Anything quoted inside a GraphQL document: a value typed into it, not part of its shape. */
export const QUOTED = /"(?:[^"\\]|\\.)*"/g;
