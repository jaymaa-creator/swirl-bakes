import { DELIVERY_OPTION, DELIVERY_FEE_SGD, BANANA_CHOCOLATE_CHIPS_PRICE_SGD } from '../config/orderPolicy.js';

export function originalBasket(text, products) {
  const quantities = {};
  let chips = false;
  for (const line of text.split(/,\s*|\n/)) {
    const match = line.trim().match(/^(.+?) [x×](\d+)(?: \(\+S\$[\d.]+\))?$/);
    if (!match) return null;
    if (match[1] === 'Chocolate chips for Banana Cake') { chips = true; continue; }
    const found = products.filter(p=>p.label===match[1]);
    if (found.length !== 1 || Object.hasOwn(quantities,found[0].id)) return null;
    quantities[found[0].id] = Number(match[2]);
  }
  return { quantities, chips };
}

export function quote(products, quantities, delivery, chips) {
  let bakes = 0, merch = 0;
  for (const p of products) {
    const amount = (quantities[p.id] || 0)*p.cents;
    if (p.merch) merch += amount;
    else bakes += amount;
  }
  if (chips) bakes += (quantities['banana-bread'] || 0)*BANANA_CHOCOLATE_CHIPS_PRICE_SGD*100;
  const fee = delivery === DELIVERY_OPTION ? DELIVERY_FEE_SGD*100 : 0;
  return {bakes,merch,fee,total:bakes+merch+fee};
}
