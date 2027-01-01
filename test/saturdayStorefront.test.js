import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

test("Saturday opens in card view using the selected batch, prices and limits", async () => {
  const server = await createServer({
    cacheDir: "node_modules/.vite-saturday-test",
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, watch: null, hmr: false, ws: false },
    appType: "custom",
  });
  try {
    const { default: BakeMenu } = await server.ssrLoadModule("/src/components/saturday/BakeMenu.jsx");
    const menu = [
      { id: "loaf", name: "Loaf", available: false, priceSgd: 15 },
      { id: "pear", name: "Pear Swirls", special: true, priceSgd: 12.5, quantityOptions: [1], allergens: "Eggs" },
      { id: "tote", name: "Tote", kind: "merch" },
    ];
    const render = (menuStatus) => renderToStaticMarkup(React.createElement(BakeMenu, {
      menu, menuStatus, form: { items: { pear: 1 } },
      batchKey: "2027-01-16", batchLabel: "Sat, 16 Jan 2027",
    }));
    const html = render("ready");
    assert.match(html, /Sat, 16 Jan/);
    assert.match(html, /List view/);
    assert.match(html, /Next bake/);
    assert.match(html, /--progress:0.5/);
    assert.deepEqual([...html.matchAll(/data-product-id="([^"]+)"/g)].map(m => m[1]), ["pear", "loaf"]);
    assert.match(html, /S\$12\.50/);
    assert.match(html, /brand-script plural/);
    assert.match(html, /Eggs/);
    assert.match(html, /Add one Pear Swirls" disabled/);
    assert.match(html, /Sold out/);
    assert.doesNotMatch(html, /Add Loaf/);
    assert.match(render("loading"), /Loading the live menu/);
    assert.match(render("error"), /Retry menu/);
    assert.doesNotMatch(render("error"), /data-product-id/);
  } finally {
    await server.close();
  }
});

test("the deadline stays in the hero and pickup details, outside the banner", async () => {
  const server = await createServer({
    cacheDir: "node_modules/.vite-saturday-story-test",
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, watch: null, hmr: false, ws: false },
    appType: "custom",
  });
  try {
    const { default: Header } = await server.ssrLoadModule("/src/components/saturday/ShopHeader.jsx");
    const banner = renderToStaticMarkup(React.createElement(Header, { basketQuantity: 0 }));
    assert.match(banner, /data-notice="Hey there Swirly Girly"/);
    assert.match(banner, /We wake and we bake every Saturday/);
    assert.match(banner, /Small-batch bakes in Singapore/);
    assert.match(banner, /Reserve early – limited batch/);
    assert.doesNotMatch(banner, /Small-batch Saturday baking/);
    assert.doesNotMatch(banner, /10pm|Pre-orders close/i);
    const { default: Hero, Story } = await server.ssrLoadModule("/src/components/saturday/SaturdayHero.jsx");
    assert.match(renderToStaticMarkup(React.createElement(Hero)), /Thursday at 10pm/);
    const html = renderToStaticMarkup(React.createElement(Story, { batchLabel: "Sat, 16 Jan 2027" }));
    assert.match(html, /instagram.com\/swirlgirl.sg/);
    assert.match(html, /instagram.com\/reel\//);
    assert.match(html, /Order by Thursday at 10pm/);
    assert.match(html, /Collect on Sat, 16 Jan 2027/);
  } finally {
    await server.close();
  }
});
