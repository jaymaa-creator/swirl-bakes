import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

test('delivery view exposes safe handoffs, pooling, warnings and clear error/empty states', async () => {
  const server = await createServer({ cacheDir: 'node_modules/.vite-deliveries-test', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' });
  try {
    const { DeliveriesView } = await server.ssrLoadModule('/src/admin/Deliveries.jsx');
    const order = { orderNumber: 'SG-FIXTURE', name: 'Fixture Customer', phone: '6591234567', itemsText: 'Cake x2', status: 'New', paid: false, completed: false, cancelled: false, duplicate: false, fulfilment: 'Delivery', address: '10 Test Road #02-03', notes: 'Ring bell' };
    const data = { batch: '2026-12-12', bakeDates: ['2026-12-12'], orders: [order], source: 'test-orders', refreshedAt: '2026-12-12T00:00:00Z', quality: { invalidDate: 0 } };
    const props = { data, pickup: '15 Test Street', selected: ['SG-FIXTURE'], includeCompleted: false };
    const render = changes => renderToStaticMarkup(React.createElement(DeliveriesView, { ...props, ...changes }));
    const html = render();
    for (const text of ['Deliveries', 'Test Sheet', 'Copy selected stops (1)', 'Copy address', 'Copy contact', 'Copy name', 'Copy phone', 'Copy unit', 'Copy stop details', 'Unpaid — check before booking', '10 Test Road #02-03', 'Remember pickup', 'Download Lalamove CSV (1)', 'Pickup name', 'Pickup phone', 'Pickup unit', 'Unit for SG-FIXTURE']) assert.ok(html.includes(text), text);
    assert.match(html, /disabled=""[^>]*>Download Lalamove CSV/);
    assert.doesNotMatch(render({ pickupDetails: { name: 'Pickup', phone: '91234567', unit: '' } }), /disabled=""[^>]*>Download Lalamove CSV/);
    assert.match(render({ units: { 'SG-FIXTURE': '#09-10' } }), /value="#09-10"/);
    assert.match(html, /href="https:\/\/web.lalamove.com\/\?location=SG&amp;pickup=15\+Test\+Street&amp;dropoff=10\+Test\+Road\+%2302-03" target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer"/i);
    assert.doesNotMatch(html, /Mark paid|Mark completed|Confirm booking/);
    for (const changes of [{ address: '' }, { duplicate: true }, { orderNumber: '' }]) {
      const blocked = render({ data: { ...data, orders: [{ ...order, ...changes }] } });
      assert.doesNotMatch(blocked, /href="https:\/\/web.lalamove/);
      assert.match(blocked, /disabled=""[^>]*>Open in Lalamove/);
      assert.match(blocked, /Copy selected stops \(0\)/);
    }
    for (const changes of [{ cancelled: true }, { completed: true }, { fulfilment: 'Self-collection' }]) {
      assert.match(render({ data: { ...data, orders: [{ ...order, ...changes }] } }), /No deliveries match this view/);
    }
    const completed = render({ includeCompleted: true, data: { ...data, orders: [{ ...order, completed: true }] } });
    assert.match(completed, /Completed — check before booking again/);
    assert.match(render({ data: { ...data, orders: [{ ...order, name: '', phone: '' }] } }), /Phone not recorded — check before booking/);
    assert.doesNotMatch(render({ error: 'Unable to load deliveries' }), /href="https:\/\/web.lalamove/);
    assert.match(render({ data: null, loading: true }), /cinnamon-loader__rotor/);
    assert.match(render({ data: { ...data, batch: '', bakeDates: [], orders: [] } }), /No upcoming bake is scheduled/);
    assert.match(render({ manualCopy: { label: 'Address', text: '<unsafe & text>' } }), /&lt;unsafe &amp; text&gt;/);
    assert.match(render({ data: { ...data, quality: { invalidDate: 1 } } }), /Invalid dates may hide orders/);
  } finally { await server.close(); }
});
