export const PICKUP_STORAGE_KEY = 'swirl-admin-delivery-pickup-v1:';

export function deliveryOrders(orders, includeCompleted = false) {
  return orders.filter(order => /^delivery(?:\s|$)/i.test(order.fulfilment)
    && !order.cancelled && !/^(cancelled|canceled|refunded)$/i.test(order.status.trim())
    && (includeCompleted || !order.completed));
}

export function canPrepareDelivery(order) {
  return deliveryOrders([order], true).length === 1 && !order.duplicate
    && Boolean(order.orderNumber.trim()) && Boolean(order.address.trim());
}

export function lalamoveLink(pickup, dropoff) {
  if (!dropoff.trim()) return '';
  const url = new URL('https://web.lalamove.com/');
  url.searchParams.set('location', 'SG');
  if (pickup.trim()) url.searchParams.set('pickup', pickup.trim());
  url.searchParams.set('dropoff', dropoff.trim());
  return url.toString();
}

export function deliveryContact(order) {
  return [order.name.trim(), order.phone ? `+${order.phone}` : ''].filter(Boolean).join('\n');
}

export function deliveryStop(order) {
  return [`Order: ${order.orderNumber}`, `Name: ${order.name || 'Not recorded'}`,
    `Phone: ${order.phone ? '+' + order.phone : 'Not recorded'}`, `Address: ${order.address}`,
    order.notes && `Order notes (check before sharing): ${order.notes}`].filter(Boolean).join('\n');
}

export function pooledDeliveryText(orders, pickup) {
  return [pickup.trim() && `Pickup: ${pickup.trim()}`,
    ...orders.filter(canPrepareDelivery).map((order, index) => `Stop ${index + 1}\n${deliveryStop(order)}`)]
    .filter(Boolean).join('\n\n');
}

export function unitFromAddress(address) {
  const explicit = address.match(/(?:^|\n)Unit:\s*([^\r\n]+)/i);
  if (explicit) return explicit[1].trim();
  const match = address.match(/(?:#\s*|\bunit\s+)(\d{1,3}\s*-\s*[0-9a-z]{1,8})\b/i);
  return match ? '#' + match[1].replace(/\s/g, '') : '';
}

export function deliveryPhone(phone) {
  if (!/^\+?[\d\s()-]+$/.test(phone.trim())) return '';
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 8) digits = '65' + digits;
  return /^\d{10,15}$/.test(digits) && !/^0+$/.test(digits) ? digits : '';
}

export function deliveryPhoneForPaste(phone) {
  const digits = deliveryPhone(phone);
  return digits.startsWith('65') && digits.length === 10 ? digits.slice(2) : digits ? '+' + digits : '';
}

export function lalamoveExportError(orders, pickup, contact) {
  if (!orders.length) return 'Select the customers for this delivery run.';
  if (orders.length > 19) return 'Select at most 19 customers, plus pickup, for Lalamove’s 20-stop limit.';
  if (!pickup.trim() || !contact.name.trim() || !deliveryPhone(contact.phone)) return 'Enter pickup address, name and a valid phone number to export.';
  if (orders.some(order => !canPrepareDelivery(order) || !order.name.trim() || !deliveryPhone(order.phone))) return 'Check each selected customer’s reference, address, name and phone in the Sheet before exporting.';
  return '';
}

export function lalamoveCsv(orders, pickup, contact, units = {}) {
  const error = lalamoveExportError(orders, pickup, contact);
  if (error) throw new Error(error);
  // Lalamove ignores the first two rows: column headings and instructions.
  // The first data row is pickup, followed by drop-offs in the displayed order.
  const rows = [
    ['1. Address', '2. Name', '3. Phone', '4. Block/floor'],
    ['Street address; pickup first below', 'Contact name', 'Phone with country code', 'Unit number, if applicable'],
    [pickup.trim(), contact.name.trim(), deliveryPhone(contact.phone), contact.unit.trim()],
    ...orders.map(order => [order.address, order.name, deliveryPhone(order.phone), units[order.orderNumber] ?? unitFromAddress(order.address)]),
  ];
  const cell = value => {
    let text = String(value);
    // Keep downloaded files inert if opened in a spreadsheet before import.
    if (/^[\s]*[=+@-]/.test(text) || /^[\t\r\n]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
  };
  return '\uFEFF' + rows.map(row => row.map(cell).join(',')).join('\r\n') + '\r\n';
}
