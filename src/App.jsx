import LoadingPreview from "./components/LoadingPreview";
import { LOADING_SEQUENCE_MS } from "./config/checkoutLoading";
import { receiptPayment, PAYNOW_TEST_HOST, PAYNOW_PRODUCTION_HOST } from "./lib/paynow";
import AdminPage from "./admin/AdminPage";
import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import PrivacySection from "./components/PrivacySection";
import FaqSection from "./components/FaqSection";
import Seo from "./components/Seo";
import ShopHeader from "./components/saturday/ShopHeader";
import SaturdayHero, { Story } from "./components/saturday/SaturdayHero";
import BakeMenu from "./components/saturday/BakeMenu";
import Testimonials from "./components/Testimonials";
import "./components/saturday/shop.css";
import { getCropPreview } from "./lib/heroCropPreview";
import LandingSection from "./components/LandingSection";
import { clearMerchWithoutBakes } from "./lib/pricing";
import PreorderModal from "./components/PreorderModal";
import SiteFooter from "./components/SiteFooter";
import OrderReceipt from "./components/OrderReceipt";
import { buildWhatsAppLink } from "./lib/orderMessaging";
import { receiptMessage, watchOrderRequest } from "./lib/orderReceipt";
import CinnamonLoader from "./components/ui/CinnamonLoader";
import StockPage from "./components/StockPage";
import BRAND from "./config/brand";
import { ALLERGEN_DISCLAIMER, FAQ, MENU, QUANTITY_OPTIONS } from "./config/products";
import {
  formatSgDate,
  fromSingaporeDateKey,
  getFollowingSaturday,
  getNearestOpenSaturday,
  isSaturdayOpen,
  toSingaporeDateKey,
} from "./lib/dates";
import useAnalytics from "./hooks/useAnalytics";
import useBodyScrollLock from "./hooks/useBodyScrollLock";
import useMenuSettings from "./hooks/useMenuSettings";
import useOrderSummary from "./hooks/useOrderSummary";
import usePreorderModalOpen from "./hooks/usePreorderModalOpen";
import useScrollReveal from "./hooks/useScrollReveal";
import { buildOrderRecord, submitOrderRequest } from "./lib/orderSubmission";

const SwirlGame = React.lazy(() => import("./components/SwirlGame"));
const PaymentPage = React.lazy(() => import("./components/PaymentPage"));
const miniGameEnabled = window.location.hostname.startsWith("test-") || ["swirlgirl.sg", "www.swirlgirl.sg", "localhost", "127.0.0.1"].includes(window.location.hostname);

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  const receiptPreviewEnabled = window.location.hostname.startsWith("test-") || ["localhost", "127.0.0.1"].includes(window.location.hostname);
  if (path === "/pay" && [PAYNOW_TEST_HOST, PAYNOW_PRODUCTION_HOST, `www.${PAYNOW_PRODUCTION_HOST}`].includes(window.location.hostname)) return <React.Suspense fallback={<p className="p-8">Loading payment details…</p>}><PaymentPage testMode={window.location.hostname === PAYNOW_TEST_HOST} /></React.Suspense>;
  if (path === "/admin" || path.startsWith("/admin/")) return <AdminPage />;
  if (path === "/loading-preview" && (receiptPreviewEnabled || miniGameEnabled)) return <LoadingPreview />;
  if (path === "/receipt-preview" && receiptPreviewEnabled) return <ReceiptPreview />;
  if (path === "/minigame" && miniGameEnabled) {
    return <React.Suspense fallback={<p className="p-8">Loading Bun Bounce...</p>}><SwirlGame /></React.Suspense>;
  }
  if (path === "/stock") {
    return <StockPage isTestSite={window.location.hostname.startsWith("test-")} />;
  }

  return <BakesLandingPage />;
}

function ReceiptPreview() {
  const [whatsappOpened, setWhatsappOpened] = useState(false);
  return <>
    <p className="bg-brandBrown p-4 text-center text-sm text-white" role="status">Demo only — no order is created. The WhatsApp button simulates a click without opening WhatsApp.</p>
    <OrderReceipt
      brand={BRAND}
      miniGameEnabled
      receipt={{ status: "saved", orderNumber: "DEMO-ONLY", whatsappOpened,
        name: "Demo customer", bakeLabel: "Demo bake date", receiptRows: [
          { name: "Cinnamon Swirls", detail: "box of 3", quantity: 2 },
          { name: "Kimchi Cheese Roll", detail: "item", quantity: 1 },
        ],
        delivery: "Self-collection", pickupTime: "Demo collection slot",
        itemsTotal: "S$46.50", deliveryFee: "S$0.00", estimatedTotal: "S$46.50", message: "Demo only" }}
      onOpenWhatsApp={(event) => { event.preventDefault(); setWhatsappOpened(true); }}
      onBrowse={() => { window.location.href = "/"; }}
    />
  </>;
}

const phoneLayout = window.matchMedia("(max-width: 639px)");
function subscribeToPhoneLayout(notify) {
  phoneLayout.addEventListener("change", notify);
  return () => phoneLayout.removeEventListener("change", notify);
}
function isPhoneLayout() { return phoneLayout.matches; }

function BakesLandingPage() {
  const mobile = useSyncExternalStore(subscribeToPhoneLayout, isPhoneLayout);
  const cropPreview = getCropPreview(new URL(window.location.href));
  const nextSaturday = getNearestOpenSaturday(new Date());
  const nextSaturdayKey = toSingaporeDateKey(nextSaturday);
  // The Worker chooses the current open batch. Do not briefly show a locally
  // guessed Saturday while the authoritative calendar snapshot is loading.
  const [activeBatchKey, setActiveBatchKey] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [receipt, setReceipt] = useState(() => {
    try {
      const stored = JSON.parse(sessionStorage.getItem("swirl-order-receipt") || "null");
      if (!stored?.id || !stored?.message) return null;
      return { ...stored, status: stored.status === "pending" ? "delayed" : stored.status };
    } catch { return null; }
  });
  const [activeOrderRequestId, setActiveOrderRequestId] = useState(null);
  const [introRequestId, setIntroRequestId] = useState(null);
  useEffect(() => {
    if (!introRequestId) return;
    const timer = window.setTimeout(() => setIntroRequestId(null), LOADING_SEQUENCE_MS);
    return () => window.clearTimeout(timer);
  }, [introRequestId]);
  const holdHandoff = Boolean(receipt && introRequestId === receipt.id && receiptPayment(receipt, undefined, { testMode: window.location.hostname === PAYNOW_TEST_HOST }));
  const handoffRequest = useRef(null);
  const phoneHandoff = navigator.userAgentData?.mobile ?? (/iPhone|Android.*Mobile/i.test(navigator.userAgent) || (mobile && window.matchMedia("(pointer: coarse)").matches));
  const [showReceipt, setShowReceipt] = useState(window.location.hash === "#receipt");
  useEffect(() => {
    if (receipt) {
      try { sessionStorage.setItem("swirl-order-receipt", JSON.stringify(receipt)); } catch { /* Receipt remains available in memory. */ }
    }
  }, [receipt]);
  useEffect(() => {
    if (holdHandoff || !showReceipt || !receipt || handoffRequest.current !== receipt.id || receipt.status !== "saved") return;
    handoffRequest.current = null;
    const message = receiptMessage(receipt, { testMode: window.location.hostname.startsWith("test-") });
    if (message) window.location.assign(buildWhatsAppLink(BRAND.waNumberE164, message));
  }, [receipt, showReceipt, holdHandoff]);
  useEffect(() => {
    const onHashChange = () => setShowReceipt(window.location.hash === "#receipt");
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    bakeWindow: nextSaturdayKey,
    delivery: BRAND.deliveryOptions[1],
    area: BRAND.pickupAreas[0],
    address: "",
    unitNumber: "",
    pickupTime: BRAND.pickupWindows[0],
    bananaChocolateChips: false,
    notes: "",
    referralCode: "",
    items: Object.fromEntries(MENU.map((item) => [item.id, 0])),
  });

  const { isOpeningModal, handleOpenPreorder } =
    usePreorderModalOpen(setForm, setModalOpen);
  const {
    menu,
    status: menuStatus,
    retry: retryMenu,
    batchKey: resolvedBatchKey,
    calendar,
  } = useMenuSettings(MENU, activeBatchKey);
  const orderableMenu = useMemo(() => menu.filter((item) => item.available !== false), [menu]);
  const hasCurrentPrices = orderableMenu.every(
    (item) => typeof item.priceSgd === "number" && Number.isFinite(item.priceSgd) && item.priceSgd > 0
  );
  const orderForm = useMemo(() => {
    const items = { ...form.items };

    menu.forEach((item) => {
      const currentQuantity = Number(items[item.id] || 0);
      const maxQuantity = item.quantityOptions?.at(-1) || QUANTITY_OPTIONS.at(-1) || 0;

      if (item.available === false) {
        items[item.id] = 0;
      } else if (currentQuantity > maxQuantity) {
        items[item.id] = maxQuantity;
      }
    });

    return clearMerchWithoutBakes({ ...form, items }, menu);
  }, [form, menu]);

  const updateBasketForm = (update) => setForm((current) =>
    clearMerchWithoutBakes(typeof update === "function" ? update(current) : update, menu)
  );
  const bakeMenu = menu.filter((item) => item.kind !== "merch");

  const selectedBatchKey = menuStatus === "ready" && resolvedBatchKey ? resolvedBatchKey : "";
  const selectedBakeDate = selectedBatchKey ? fromSingaporeDateKey(selectedBatchKey) : null;
  const hasCalendar = calendar.length > 0;
  const followingBatchKey = selectedBatchKey
    ? calendar.find((entry) => entry.open && entry.date > selectedBatchKey)?.date ||
      (hasCalendar ? "" : toSingaporeDateKey(getFollowingSaturday(selectedBakeDate || nextSaturday)))
    : "";
  const isSelectedBakeOpen = selectedBakeDate ? isSaturdayOpen(selectedBakeDate, new Date()) : false;
  const displayBakeWindow = selectedBakeDate ? formatSgDate(selectedBakeDate) : "";

  const {
    itemsTotal,
    addOnTotal,
    deliveryFee,
    estimatedTotal,
    isDeliveryEligible,
    hasSelectedItems,
    hasSelectedBakes,
    waMessage,
    money,
  } = useOrderSummary({
    form: { ...orderForm, bakeWindow: displayBakeWindow },
    menu: orderableMenu,
    brandName: BRAND.name,
    waNumberE164: BRAND.waNumberE164,
    deliveryMinimumSgd: BRAND.deliveryMinimumSgd,
    deliveryFeeSgd: BRAND.deliveryFeeSgd,
  });
  const hasRequiredContactDetails = Boolean(form.name.trim() && form.phone.trim());
  const isDeliverySelection = form.delivery.toLowerCase().includes("delivery");
  const hasRequiredFulfilmentDetails = isDeliverySelection
    ? Boolean(form.address.trim())
    : Boolean(form.pickupTime.trim());

  useBodyScrollLock(modalOpen);
  useScrollReveal();
  useAnalytics();



  const basketQuantity = orderableMenu.reduce((total, item) => total + Number(orderForm.items[item.id] || 0), 0);
  const openHeaderPreorder = () => {
    if (!hasSelectedItems) {
      document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    handleOpenPreorder(selectedBatchKey, "header-primary");
  };
  const showFollowingBatch = () => {
    if (!followingBatchKey) return;

    setForm((current) => ({
      ...current,
      bakeWindow: followingBatchKey,
      items: Object.fromEntries(MENU.map((item) => [item.id, 0])),
    }));
    setActiveBatchKey(followingBatchKey);
  };

  const closePreorderModal = () => setModalOpen(false);

  const handleOrderIntent = (message, turnstileToken) => {
    if (!hasSelectedBakes) return;
    const order = buildOrderRecord({
      form: { ...orderForm, bakeWindow: selectedBatchKey },
      menu: orderableMenu,
      estimatedTotal,
      moneyFormatter: money,
    });
    // Keep the display names from checkout, even if the next menu changes.
    const receiptRows = order.lineItems.map(({ productId, quantity }) => {
      const item = orderableMenu.find(product => product.id === productId);
      return { name: item.name, detail: item.orderDescription, quantity };
    });
    if (addOnTotal > 0) {
      receiptRows.push({
        name: "Chocolate chips for Banana Cake",
        detail: "+" + money(addOnTotal),
        quantity: Number(orderForm.items["banana-bread"]),
      });
    }
    const id = crypto.randomUUID();
    handoffRequest.current = phoneHandoff ? id : null;
    setIntroRequestId(id);
    setActiveOrderRequestId(id);
    setReceipt({
      ...order, receiptRows, id, message, status: "pending", orderNumber: "",
      bakeLabel: displayBakeWindow, itemsTotal: money(itemsTotal),
      deliveryFee: money(deliveryFee), whatsappOpened: false,
    });
    setModalOpen(false);
    setShowReceipt(true);
    window.history.pushState(null, "", "#receipt");
    window.scrollTo(0, 0);
    setForm((current) => ({
      ...current, items: {}, bananaChocolateChips: false,
      notes: "", address: "", unitNumber: "", referralCode: "", delivery: BRAND.deliveryOptions[1],
    }));
    // The request runs once. Timeouts never retry a possibly saved order.
    watchOrderRequest(submitOrderRequest(id, order, turnstileToken), (update) => {
      setReceipt((current) => current?.id === id ? { ...current, ...update } : current);
    }).finally(() => setActiveOrderRequestId(current => current === id ? null : current));
  };

  if (showReceipt && receipt) {
    return <OrderReceipt receipt={holdHandoff ? { ...receipt, status: "pending" } : receipt} phoneHandoff={phoneHandoff} requestPending={activeOrderRequestId === receipt.id} brand={BRAND} miniGameEnabled={miniGameEnabled} testMode={window.location.hostname.startsWith("test-")}
      onOpenWhatsApp={() => setReceipt((current) => ({ ...current, whatsappOpened: true }))}
      onBrowse={() => {
        handoffRequest.current = null;
        setShowReceipt(false);
        window.history.pushState(null, "", "#menu");
        if (receipt.status === "rejected") {
          window.location.reload();
          return;
        }
        requestAnimationFrame(() => document.getElementById("menu")?.scrollIntoView());
      }}
    />;
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Seo brand={BRAND} menu={menu} faq={FAQ} />
      <div className="saturday">
        <ShopHeader basketQuantity={basketQuantity} onBag={openHeaderPreorder}
          onReceipt={receipt ? () => {
            setShowReceipt(true);
            window.history.pushState(null, "", "#receipt");
            window.scrollTo(0, 0);
          } : undefined} />
        <main>
          {cropPreview ? <LandingSection mobile={mobile} brand={BRAND} batchDate={selectedBakeDate} batchLabel={displayBakeWindow} /> : <SaturdayHero />}
          <div className="tile-divider" aria-hidden="true" />
          <BakeMenu key={selectedBatchKey} menu={bakeMenu} menuStatus={menuStatus}
            form={orderForm} setForm={updateBasketForm} onRetry={retryMenu}
            onBag={openHeaderPreorder} batchKey={selectedBatchKey} batchLabel={displayBakeWindow}
            followingBatchLabel={followingBatchKey ? formatSgDate(fromSingaporeDateKey(followingBatchKey)) : ""}
            onShowFollowingBatch={showFollowingBatch} />
          <div className="tile-divider" aria-hidden="true" />
          <Story batchLabel={displayBakeWindow} />
        </main>
      </div>

      {isOpeningModal ? (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-cream/90 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3">
            <CinnamonLoader size={80} className="text-brandBrown" />
            <div className="text-sm font-medium text-inkMuted">Preparing your preorder...</div>
          </div>
        </div>
      ) : null}

      <div className="saturday">
        <div className="shop-notes">
          <Testimonials />
          <FaqSection faq={FAQ} />
          <PrivacySection brand={BRAND} />
          {miniGameEnabled && (
            <section className="game-link" aria-label="Mini-game">
              <a href="/minigame" target="_blank" rel="noopener noreferrer">
                <CinnamonLoader size={56} className="text-brandBrown" />
                Play Bun Bounce
                <span aria-hidden="true">↗</span>
              </a>
            </section>
          )}
        </div>
        <SiteFooter brand={BRAND} />
      </div>
      {hasSelectedItems && !modalOpen && !showReceipt ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
          <button type="button" onClick={openHeaderPreorder} className="mx-auto flex w-full max-w-2xl items-center justify-between rounded-button bg-[#772d22] px-5 py-3 font-semibold text-white">
            <span>View order · {basketQuantity} {basketQuantity === 1 ? "item" : "items"}</span>
            <span>{money(itemsTotal)}</span>
          </button>
        </div>
      ) : null}

      <PreorderModal
        phoneHandoff={phoneHandoff}
        mobile={mobile}
        open={modalOpen}
        onClose={closePreorderModal}
        form={{ ...orderForm, bakeWindow: selectedBatchKey }}
        setForm={updateBasketForm}
        estimatedTotal={estimatedTotal}
        itemsTotal={itemsTotal}
        addOnTotal={addOnTotal}
        deliveryFee={deliveryFee}
        isDeliveryEligible={isDeliveryEligible}
        waMessage={waMessage}
        bakeWindowLabel={displayBakeWindow}
        hasSelectedItems={hasSelectedItems}
        canSubmitOrder={
          hasSelectedItems &&
          hasSelectedBakes &&
          isSelectedBakeOpen &&
          hasRequiredContactDetails &&
          hasRequiredFulfilmentDetails &&
          menuStatus === "ready" &&
          hasCurrentPrices &&
          (!form.delivery.toLowerCase().includes("delivery") || isDeliveryEligible)
        }
        hasCurrentPrices={hasCurrentPrices}
        onRetryMenu={retryMenu}
        isBakeWindowOpen={isSelectedBakeOpen}
        menuStatus={menuStatus}
        menu={menu}
        quantityOptions={QUANTITY_OPTIONS}
        allergenDisclaimer={ALLERGEN_DISCLAIMER}
        money={money}
        brand={BRAND}
        onOrderIntent={handleOrderIntent}
      />
    </div>
  );
}
