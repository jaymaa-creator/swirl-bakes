import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

test("checkout provides inline consent and actionable footer instead of a disabled button", async () => {
  const server = await createServer({ optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom" });
  try {
    const { default: PreorderModal } = await server.ssrLoadModule("/src/components/PreorderModal.jsx");
    const render = (changes = {}) => renderToStaticMarkup(React.createElement(PreorderModal, {
      open: true, onClose() {}, setForm() {}, onRetryMenu() {},
      form: { name: "", phone: "", delivery: "Self-collection", pickupTime: "11am-12pm", address: "", notes: "", items: {} },
      estimatedTotal: 0, itemsTotal: 0, addOnTotal: 0, deliveryFee: 0,
      isDeliveryEligible: false, waMessage: "Test order", bakeWindowLabel: "Test batch",
      hasSelectedItems: false, hasCurrentPrices: true, canSubmitOrder: false,
      isBakeWindowOpen: true, menuStatus: "ready", menu: [], quantityOptions: [1, 2],
      allergenDisclaimer: "Test allergen notice: cross-contamination is possible.", money: n => `S$${n}`,
      brand: { deliveryOptions: ["Delivery", "Self-collection"], deliveryFeeSgd: 15, deliveryMinimumSgd: 30, pickupWindows: ["11am-12pm"], orderCutoffLabel: "Thursday" },
      ...changes,
    }));
    const html = render();
    for (const mobile of [false, true]) {
      assert.doesNotMatch(render({ mobile }), /referral|Give S\$5/i);
      assert.match(render({ mobile }), /Your bag[\s\S]*Your details[\s\S]*Collection or delivery[\s\S]*Order summary/);
    }
    assert.match(html, /Place order to continue to WhatsApp/);
    assert.match(render({ phoneHandoff: true }), /Place order &amp; open WhatsApp/);
    assert.match(render({ mobile: true }), /Choose your bakes/);
    const mobileContact = render({ mobile: true, hasSelectedItems: true });
    assert.match(mobileContact, /Go to contact details/);
    assert.doesNotMatch(mobileContact, /Place order/);
    assert.match(html, /To continue: Enter your name/);
    const checkoutButton = html.match(/<button[^>]*aria-describedby="checkout-guidance"[^>]*>/)?.[0];
    assert.ok(checkoutButton);
    assert.doesNotMatch(checkoutButton, /disabled/);
    assert.match(html, /id="order-allergens" type="checkbox" required/);
    assert.match(html, /Test allergen notice: cross-contamination is possible/);
    assert.equal((html.match(/role="dialog"/g) || []).length, 1);
    assert.doesNotMatch(html, /Please read…|I understand, continue|I confirm I have read/);
    assert.match(render({ menuStatus: "error" }), /Retry menu/);
    assert.match(render({ menuStatus: "loading" }), /menu and prices are loading/);
    assert.equal(render({ open: false }), "");
    const deliveryForm = { name: 'Fixture', phone: '91234567', delivery: 'Delivery', pickupTime: '', address: '20 Test Road', unitNumber: '#26-03', notes: '', items: {} };
    for (const mobile of [false, true]) {
      const delivery = render({ form: deliveryForm, isDeliveryEligible: true, mobile });
      const addressInput = delivery.match(/<input[^>]*id="order-address"[^>]*>/)?.[0];
      assert.ok(addressInput);
      assert.match(addressInput, /name="address-line1"/);
      assert.match(addressInput, /autoComplete="address-line1"/i);
      assert.match(delivery, /for="order-unit-number"[^>]*>Unit number/);
      const unitInput = delivery.match(/<input[^>]*id="order-unit-number"[^>]*>/)?.[0];
      assert.ok(unitInput);
      assert.match(unitInput, /autoComplete="address-line2"/i);
      assert.match(unitInput, /maxLength="40"/i);
      assert.match(unitInput, /value="#26-03"/);
      assert.doesNotMatch(unitInput, /required/);
      assert.doesNotMatch(delivery, /Include unit number|postal code, unit number/);
    }
    assert.doesNotMatch(html, /id="order-unit-number"/);
  } finally { await server.close(); }
});
