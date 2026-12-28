export function validCatalogProduct(p) {
  const safe = (s, limit) => typeof s === 'string' && s === s.trim() &&
    s.length <= limit && !/^[=+@'-]/.test(s) && !Array.from(s).some(ch=>ch.charCodeAt(0)<32);
  return p && safe(p.name, 64) && /[a-z0-9]/i.test(p.name) && !p.name.includes(',') &&
    safe(p.per, 40) && !!p.per && !p.per.includes(',') &&
    safe(p.description, 500) && safe(p.allergens, 200) &&
    Number.isSafeInteger(p.cents) && p.cents > 0 && p.cents <= 1000000 &&
    Number.isSafeInteger(p.limit) && p.limit >= 1 && p.limit <= 10000 &&
    Number.isSafeInteger(p.max) && p.max >= 1 && p.max <= Math.min(99, p.limit);
}
