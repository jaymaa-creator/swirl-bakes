import test from 'node:test';
import assert from 'node:assert/strict';
import { canPrepareDelivery, deliveryContact, deliveryOrders, deliveryStop, lalamoveLink, pooledDeliveryText } from '../src/admin/deliveries.js';

const order = { orderNumber: 'SG-FIXTURE', name: 'Test Customer', phone: '6591234567', address: '10 Test Road #02-03, Singapore 123456', notes: 'Ring bell', fulfilment: 'Delivery - flat S$15 fee', status: 'New', paid: false, completed: false, cancelled: false, duplicate: false };

test('delivery handoff excludes collection, cancellations, refunds and completed by default', () => {
  const orders = [order, ...[
    { fulfilment: 'Self-collection' }, { fulfilment: 'Other delivery' }, { cancelled: true },
    { status: 'Cancelled' }, { status: 'Canceled' }, { status: 'Refunded' }, { completed: true },
  ].map((changes, i) => ({ ...order, orderNumber: `SG-${i}`, ...changes }))];
  assert.deepEqual(deliveryOrders(orders), [order]);
  assert.deepEqual(deliveryOrders(orders, true).map(row => row.orderNumber), ['SG-FIXTURE', 'SG-6']);
  assert.equal(canPrepareDelivery(order), true); // Unpaid remains visible, not silently excluded.
  for (const changes of [{ duplicate: true }, { orderNumber: ' ' }, { address: ' ' }, { cancelled: true }, { status: 'Refunded' }, { fulfilment: 'Self-collection' }]) {
    assert.equal(canPrepareDelivery({ ...order, ...changes }), false);
  }
});

test('Lalamove links encode exact addresses and only send documented address parameters', () => {
  const pickup = '15 Test Street #01-02 & Bakery + Door A';
  const address = '10 Test Road #02-03\nSingapore 123456?note=hello&pickup=elsewhere';
  const url = new URL(lalamoveLink(pickup, address));
  assert.equal(url.origin, 'https://web.lalamove.com');
  assert.deepEqual([...url.searchParams.keys()], ['location', 'pickup', 'dropoff']);
  assert.equal(url.searchParams.get('location'), 'SG');
  assert.equal(url.searchParams.get('pickup'), pickup);
  assert.equal(url.searchParams.get('dropoff'), address);
  assert.equal(url.hash, '');
  assert.equal(new URL(lalamoveLink('', address)).searchParams.has('pickup'), false);
  assert.equal(lalamoveLink(pickup, ' '), '');
});

test('copy text preserves phones and notes; pooling keeps shown order and excludes unsafe records', () => {
  assert.equal(deliveryContact(order), 'Test Customer\n+6591234567');
  assert.equal(deliveryContact({ ...order, phone: '' }), 'Test Customer');
  assert.equal(deliveryContact({ ...order, phone: '', name: '' }), '');
  assert.match(deliveryStop(order), /Order notes \(check before sharing\): Ring bell/);
  const text = pooledDeliveryText([order, { ...order, orderNumber: 'SG-2', phone: '' }, { ...order, duplicate: true }], '15 Test Street');
  assert.match(text, /^Pickup: 15 Test Street\n\nStop 1\nOrder: SG-FIXTURE/);
  assert.match(text, /Stop 2\nOrder: SG-2/);
  assert.match(text, /Phone: Not recorded/);
  assert.doesNotMatch(text, /Stop 3/);
  assert.equal(pooledDeliveryText([], ''), '');
});
