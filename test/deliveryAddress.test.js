import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDeliveryAddress } from '../src/lib/deliveryAddress.js';
import { buildOrderRecord } from '../src/lib/orderSubmission.js';
import { buildOrderMessage } from '../src/lib/orderMessaging.js';
import { unitFromAddress, lalamoveCsv } from '../src/admin/deliveries.js';
import { normalizeOrderRequest } from '../src/worker.js';

const form = { name: 'Fixture Customer', phone: '6591234567', bakeWindow: '2026-12-12', delivery: 'Delivery - flat S$15 fee', pickupTime: '', address: '20 Test Road, Singapore 123456', unitNumber: '26-03', notes: '', items: { rolls: 2 } };
const menu = [{ id: 'rolls', name: 'Cinnamon Rolls' }];
const orderFor = changes => buildOrderRecord({ form: { ...form, ...changes }, menu, estimatedTotal: 50, moneyFormatter: n => `S$${n}` });

test('separate unit survives order formatting, existing Worker contract, WhatsApp and Lalamove export', () => {
  const order = orderFor({});
  assert.equal(order.address, '20 Test Road, Singapore 123456\nUnit: 26-03');
  const validated = normalizeOrderRequest({ requestId: '12345678-1234-4123-8123-123456789abc', order });
  assert.equal(validated.error, undefined);
  assert.equal(validated.order.address, order.address);
  const message = buildOrderMessage({ brandName: 'Swirl Girl', form, menu, estimatedTotal: 50, moneyFormatter: n => `S$${n}` });
  assert.ok(message.includes(`Address: ${order.address}`));
  assert.equal(unitFromAddress(order.address), '26-03');
  const csv = lalamoveCsv([{ ...order, phone: '6591234567', orderNumber: 'SG-TEST', fulfilment: form.delivery, status: 'New', cancelled: false, duplicate: false, completed: false }], 'Pickup Street', { name: 'Pickup', phone: '91234567', unit: '' });
  assert.match(csv, /"26-03"\r\n$/);
});

test('optional/legacy unit values preserve old addresses; collection never sends address or unit', () => {
  assert.equal(formatDeliveryAddress(' 20 Test Road ', ' #02-03 '), '20 Test Road\nUnit: #02-03');
  assert.equal(formatDeliveryAddress('20 Test Road'), '20 Test Road');
  assert.equal(formatDeliveryAddress('20 Test Road #02-03', ''), '20 Test Road #02-03');
  assert.equal(formatDeliveryAddress('', '#02-03'), '');
  assert.equal(orderFor({ unitNumber: undefined }).address, form.address);
  assert.equal(orderFor({ delivery: 'Self-collection - agreed pickup point', pickupTime: '11am-12pm' }).address, '');
  assert.equal(unitFromAddress('20 Test Road\nUnit: Lobby reception'), 'Lobby reception');
  assert.equal(unitFromAddress('20 Test Road #02-03\nUnit: #09-10'), '#09-10');
  const message = buildOrderMessage({ brandName: 'Swirl Girl', form: { ...form, delivery: 'Self-collection' }, menu, estimatedTotal: 50, moneyFormatter: n => `S$${n}` });
  assert.doesNotMatch(message, /Unit:|26-03|Address:/);
});
