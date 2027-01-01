import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const tote = { id: "tote-bag", name: "Tote bag", kind: "merch", priceSgd: 10,
  available: true, remainingQuantity: 2, quantityOptions: [1, 2],
  quantityLabel: "bag", quantityLabelPlural: "bags", image: "/tote.webp" };

test("checkout swag is optional, uses published stock limits and requires bakes", async () => {
  const server = await createServer({ optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom" });
  try {
    const { default: CheckoutSwag } = await server.ssrLoadModule("/src/components/CheckoutSwag.jsx");
    const render = (changes = {}) => renderToStaticMarkup(React.createElement(CheckoutSwag, {
      menu: [tote], items: {}, hasBakes: true, quantityOptions: [1, 2, 3], onQuantityChange() {}, ...changes,
    }));
    const html = render();
    assert.match(html, /Swirl Girl.* Swag/);
    assert.match(html, /Optional/);
    assert.match(html, /Become a Swirly Girly/);
    assert.doesNotMatch(html, /Add a little Swirl Girl/);
    assert.match(html, /src="\/tote.webp"/);
    assert.match(html, /S\$10\.00/);
    assert.match(html, /2 available/);
    assert.match(html, /aria-label="Add Tote bag to bag"/);
    assert.doesNotMatch(html, /3 bags|disabled=""|>Remove</);
    const noBakes = render({ hasBakes: false });
    assert.match(noBakes, /Choose your bakes first/);
    assert.equal((noBakes.match(/disabled=""/g) || []).length, 1);
    const selected = render({ items: { "tote-bag": 2 } });
    assert.match(selected, /aria-live="polite">2</);
    assert.match(selected, /aria-label="Add one bag of Tote bag" disabled/);
    assert.doesNotMatch(render({ items: { "tote-bag": 1 } }), /aria-label="Add one bag of Tote bag" disabled/);
    assert.match(selected, /aria-label="Remove Tote bag"/);
    const soldOut = render({ menu: [{ ...tote, available: false, remainingQuantity: 0, quantityOptions: [] }] });
    assert.match(soldOut, /Sold out/);
    assert.doesNotMatch(soldOut, /<button|Sold out for this bake/);
    assert.equal(render({ menu: [] }), "");
    assert.doesNotMatch(render({ menu: [{ ...tote, remainingQuantity: null }] }), /null available/);

    const { default: PreorderModal } = await server.ssrLoadModule("/src/components/PreorderModal.jsx");
    const { default: brand } = await server.ssrLoadModule("/src/config/brand.js");
    const props = { open: true, onClose() {}, form: { items: { bake: 1 }, delivery: brand.deliveryOptions[1], name: "", phone: "", pickupTime:"", notes: "" },
      setForm() {}, estimatedTotal: 15, itemsTotal: 15, addOnTotal: 0, deliveryFee: 0,
      isDeliveryEligible: false, waMessage: "Order", menuStatus: "ready", quantityOptions: [1, 2, 3],
      menu: [{ id: "bake", name: "Test bake", priceSgd: 15, available: true, quantityOptions: [1] }, tote],
      money: (value) => `S$${Number(value).toFixed(2)}`, brand };
    const checkout = renderToStaticMarkup(React.createElement(PreorderModal, props));
    assert.equal((checkout.match(/Tote bag<\/h3>/g) || []).length, 1);
    assert.doesNotMatch(checkout.slice(0, checkout.indexOf('aria-labelledby="checkout-swag-title"')), /Tote bag/);
    assert.ok(checkout.indexOf('checkout-swag-title') < checkout.indexOf('Collection or delivery'));
    assert.doesNotMatch(renderToStaticMarkup(React.createElement(PreorderModal, { ...props, menuStatus: "loading" })), /Swirl Girl.* Swag/);
    assert.doesNotMatch(renderToStaticMarkup(React.createElement(PreorderModal, { ...props, menu: props.menu.slice(0, 1) })), /Swirl Girl.* Swag/);
  } finally {
    await server.close();
  }
});
