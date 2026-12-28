export function createCalendarDraft(data, date) {
  const old = data.dates.find(day => day.date === date);
  const prior = data.dates.filter(day => day.date < date && day.open).sort((a, b) => a.date.localeCompare(b.date)).at(-1);
  const eligible = data.products.filter(product => product.price > 0 && data.products.filter(other => other.id === product.id).length === 1);
  const defaults = eligible.filter(product => product.available).map(product => product.id);
  const productIds = (old?.productIds ?? prior?.productIds ?? (prior || old ? defaults : []))
    .filter(id => eligible.some(product => product.id === id));
  const source = old || prior;
  const specialProductIds = (source?.specialProductIds ?? eligible.filter(product => product.special).map(product => product.id))
    .filter(id => productIds.includes(id));
  return { date, open: old?.open ?? false, previous: JSON.stringify(old || null), productIds: [...productIds], specialProductIds: [...specialProductIds], reservations: data.count[date] || 0 };
}

export function selectCalendarProduct(draft, id, selected) {
  return { ...draft,
    productIds: selected ? [...new Set([...draft.productIds, id])] : draft.productIds.filter(value => value !== id),
    specialProductIds: selected ? draft.specialProductIds : draft.specialProductIds.filter(value => value !== id),
  };
}
