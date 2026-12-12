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
