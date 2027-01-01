import Lettering from "./saturday/Lettering";
import { receiptPayment } from "../lib/paynow";
import { buildWhatsAppLink } from "../lib/orderMessaging";
import { receiptMessage } from "../lib/orderReceipt";
import BunProgress, { LoadingWords } from "./BunProgress";

// Older receipts stored the entire list as text. Keep commas inside product names.
function previousRows(items) {
  if (!items) return [];
  return items.split(/(?<= x\d+), /).map(line => {
    const match = line.match(/^(.+?) x(\d+)(?: \((\+S\$[\d.]+)\))?$/);
    return match ? { name: match[1], quantity: match[2], detail: match[3] } : { name: line };
  });
}

function ReceiptItems({ receipt }) {
  const rows = receipt.receiptRows ?? previousRows(receipt.items);
  return (
    <div className="receipt-items">
      <dt>Your bakes</dt>
      <dd>
        <ul>
          {rows.map(({ name, detail, quantity }, index) => (
            <li key={index}>
              <div>
                <Lettering>{name}</Lettering>
                {detail && <span className="receipt-detail">{detail}</span>}
              </div>
              {quantity && <strong>× {quantity}</strong>}
            </li>
          ))}
        </ul>
      </dd>
    </div>
  );
}

export default function OrderReceipt({ receipt, brand, onBrowse, onOpenWhatsApp, miniGameEnabled = false, testMode = false, requestPending = false, phoneHandoff = false }) {
  const payment = receiptPayment(receipt, undefined, { testMode });
  const pending = receipt.status === "pending";
  const loading = pending || (receipt.status === "delayed" && requestPending);
  const saved = receipt.status === "saved";
  const rejected = receipt.status === "rejected";
  return (
    <main className="order-design order-page">
      <section className="order-paper">
        {saved && <div className="receipt-tiles" aria-hidden="true" />}
        <div className="order-title"><Lettering>{brand.name}</Lettering><span>Saturday bakes</span></div>
        {testMode ? <p className="mt-3 font-semibold text-brandBrown">TEST order only — WhatsApp will open a draft for you to review and send.</p> : null}
        <h1 className="mt-4 text-3xl text-ink" tabIndex={-1} autoFocus>{loading ? "Saving your request" : saved ? "Your order request" : "Order update"}</h1>
        <div className="mt-5 rounded-2xl border border-line bg-cream p-4" role="status">
          {loading ? <>
            <div className="flex items-center gap-3 font-semibold text-brandBrown">
              <LoadingWords />
              <span className="sr-only">{pending ? "Saving your order and preparing its QR link…" : "Still waiting for your order reference…"}</span>
            </div>
            <BunProgress />
            <p className="text-sm text-inkMuted">{pending ? (phoneHandoff ? "WhatsApp will open when your order is ready." : "When your order is ready, open WhatsApp in a new tab.") : "Keep this page open. Your request is still in progress."}</p>
          </> : <>
          <p className="font-semibold text-ink">{saved ? `Reference: ${receipt.orderNumber}` : pending ? "Getting your order reference..." : rejected ? "This order was not recorded" : "Reference not confirmed yet"}</p>
          <p className="mt-2 text-sm leading-6 text-inkMuted">
            {saved
              ? payment ? "Your request has been recorded. Send the message below to arrange confirmation and PayNow payment." : "Your request has been recorded, but its payment QR link is unavailable. Do not place another order. Contact the bakery and quote your reference."
              : pending
                ? "Your details are on this receipt. We are checking that your request was recorded."
                : rejected
                  ? "The selected bakes or prices changed. Return to the menu, refresh it, and choose from the current availability."
                  : loading ? "Still saving your order and preparing its QR link. Please wait here; do not place another order."
                  : "The save could not be verified. Do not place another order. Contact the bakery with the request ID below so we can check the Sheet."}
          </p>
          </>}
          {!rejected ? <p className="mt-2 text-xs text-inkMuted">Awaiting bakery confirmation. Payment has not been confirmed.</p> : null}
        </div>
        <dl className="mt-6 grid gap-4 text-sm">
          <div><dt className="text-inkMuted">Bake date</dt><dd className="font-semibold">{receipt.bakeLabel}</dd></div>
          <div><dt className="text-inkMuted">For</dt><dd>{receipt.name}</dd></div>
          <ReceiptItems receipt={receipt} />
          <div><dt className="text-inkMuted">Fulfilment</dt><dd>{receipt.delivery}</dd><dd>{receipt.address || receipt.pickupTime}</dd></div>
          {receipt.notes ? <div><dt className="text-inkMuted">Notes</dt><dd>{receipt.notes}</dd></div> : null}
        </dl>
        <div className="mt-6 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><span>Items</span><span>{receipt.itemsTotal}</span></div>
          <div className="mt-2 flex justify-between"><span>Delivery</span><span>{receipt.deliveryFee}</span></div>
          {receipt.referralDiscountSgd > 0 ? <div className="mt-2 flex justify-between text-brandBrown"><span>Discount</span><span>−S${receipt.referralDiscountSgd.toFixed(2)}</span></div> : null}
          {receipt.creditRedeemedSgd > 0 ? <div className="mt-2 flex justify-between text-brandBrown"><span>Credit applied</span><span>−S${receipt.creditRedeemedSgd.toFixed(2)}</span></div> : null}
          <div className="mt-3 flex justify-between text-lg font-semibold"><span>Total</span><span>{Number.isFinite(receipt.amountDueSgd) ? `S$${receipt.amountDueSgd.toFixed(2)}` : receipt.estimatedTotal}</span></div>
        </div>
        {payment ? <div className="mt-6 rounded-2xl border border-line bg-cream p-4">
          <h2 className="font-semibold text-ink">Your payment QR is ready</h2>
          <p className="mt-2 text-sm leading-6 text-inkMuted">Send your order on WhatsApp first. The message includes a link to your QR and exact total, so you can return to it after bakery confirmation.</p>
          {testMode ? <p className="mt-2 text-xs font-semibold text-brandBrown">Test order: paying this QR sends real money.</p> : null}
          <a href={payment.url} target="_blank" rel="noopener noreferrer" className="mt-3 block text-sm font-semibold text-brandBrown underline">View payment QR</a>
        </div> : null}
        {payment ? (
          <a href={buildWhatsAppLink(brand.waNumberE164, receiptMessage(receipt, { testMode }))} target={phoneHandoff ? "_self" : "_blank"} rel="noopener noreferrer" onClick={event => {
            if (!receiptPayment(receipt, undefined, { testMode })) { event.preventDefault(); return; }
            onOpenWhatsApp?.(event);
          }} className="mt-6 block rounded-button bg-brandBrown px-5 py-3 text-center font-semibold text-white">
            {receipt.whatsappOpened ? "Open WhatsApp again" : "Send via WhatsApp"}
          </a>
        ) : !rejected ? <div className="mt-6">
          <button type="button" disabled className="w-full rounded-button bg-brandBrown px-5 py-3 text-center font-semibold text-white opacity-50">WhatsApp waiting for QR link</button>
          {!loading && <p className="mt-3 break-words text-sm text-inkMuted">Contact the bakery on +{brand.waNumberE164.replace(/\D/g, "")}.{receipt.orderNumber ? ` Quote order ${receipt.orderNumber}.` : receipt.id ? ` Quote request ID ${receipt.id}.` : ""}</p>}
        </div> : null}
        {payment && receipt.whatsappOpened ? <p className="mt-3 text-sm text-inkMuted">Tap Send in WhatsApp to finish. This page cannot check whether your message was delivered.</p> : null}
        {miniGameEnabled && payment && receipt.whatsappOpened ? (
          <div className="mt-6 rounded-2xl border border-line bg-cream p-4">
            <p className="text-sm text-inkMuted">Sent your message? Enjoy a little Bun Bounce while you wait.</p>
            <a href="/minigame" target="_blank" rel="noopener noreferrer" className="mt-3 block rounded-button border border-brandBrown px-5 py-3 text-center font-semibold text-brandBrown">
              Play Bun Bounce <span className="block text-xs font-normal">Opens in a new tab</span>
            </a>
          </div>
        ) : null}
        <button type="button" onClick={onBrowse} className="mt-4 w-full rounded-button border border-line px-5 py-3 text-sm">Back to menu</button>
      </section>
    </main>
  );
}
