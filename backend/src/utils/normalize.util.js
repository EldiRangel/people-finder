export function cleanString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function parseInterests(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => cleanString(item).slice(0, 30))
      .filter(Boolean)
      .slice(0, 10);
  }

  if (typeof value !== 'string') return [];

  return value
    .split(',')
    .map((item) => item.trim().slice(0, 30))
    .filter(Boolean)
    .slice(0, 10);
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function containsWhitespace(value) {
  return typeof value === 'string' && /\s/.test(value);
}

export function toPositiveInt(value) {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : null;
}
