import { NAME_KEY, PERSON_KEY, PERSONAL_KEY } from './patterns';

const SHORTEST = 3;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function collect(value: unknown, aboutPerson: boolean, found: Set<string>) {
  if (Array.isArray(value)) {
    for (const item of value) collect(item, aboutPerson, found);
    return;
  }
  if (!isObject(value)) return;
  const person = aboutPerson || Object.keys(value).some((key) => PERSONAL_KEY.test(key));
  for (const [key, inner] of Object.entries(value)) {
    // A bare `name` is a person's only inside something that is about a person.
    const named = NAME_KEY.test(key) || (person && /^name$/i.test(key));
    if (typeof inner === 'string' && named) {
      // A full name is hidden as a whole and word by word; an email also by the part before the @.
      for (const word of [inner, ...inner.split(/[\s@]+/)]) {
        if (word.trim().length >= SHORTEST) found.add(word.trim().toLowerCase());
      }
    } else {
      collect(inner, person || PERSON_KEY.test(key), found);
    }
  }
}

/** The trader's name and email, wherever a firm states them, so that they can be hidden everywhere else too. */
export function personalWords(bodies: readonly unknown[]): string[] {
  const found = new Set<string>();
  for (const body of bodies) collect(body, false, found);
  return [...found];
}
