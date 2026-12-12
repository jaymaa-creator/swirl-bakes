import BakeCalendar from './BakeCalendar.jsx';
import StockCheck from './StockCheck.jsx';
import BakeOrders from './BakeOrders.jsx';
import SalesReport from './SalesReport.jsx';
import MenuPhotos from './MenuPhotos.jsx';
import { lazy, Suspense, useEffect, useState } from 'react';

const Deliveries = lazy(() => import('./Deliveries.jsx'));

export default function AdminPage() {
  const [tab, setTab] = useState('sales');
  const [session, setSession] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/admin/session', { signal: controller.signal, cache: 'no-store', redirect: 'error' })
      .then(async response => {
        if (!response.ok) throw new Error('Please sign in again to access your dashboard.');
        const data = await response.json();
        if (data.role !== 'admin' || !data.email) throw new Error('Unable to verify your admin session.');
        setSession(data);
      }).catch(error => { if (error.name !== 'AbortError') setError(error.message); });
    return () => controller.abort();
  }, []);
  return <main className="min-h-screen bg-cream px-5 py-8 text-ink sm:px-10">
    <div className="mx-auto max-w-5xl">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <a href="/" className="font-display text-3xl">Swirl Girl</a>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <span className="rounded-full bg-white px-3 py-1 text-inkMuted">Admin</span>
          {session && <a className="underline underline-offset-4" href="/cdn-cgi/access/logout">Sign out</a>}
        </div>
      </header>
      <section className="py-8 sm:py-10">
        <p className="mb-3 text-sm uppercase tracking-widest text-brandBrown">Your workspace</p>
        <h1 className="font-display text-4xl sm:text-5xl">Welcome back.</h1>
        {!session && !error && <p className="mt-6 text-inkMuted" role="status">Checking your sign-in…</p>}
        {error && <div className="mt-6" role="alert"><p>{error}</p><a className="mt-4 inline-block underline" href="/admin">Sign in again</a></div>}
        {session && <>
          <p className="mt-4 break-words text-inkMuted">Signed in as {session.email}</p>
          <nav aria-label="Admin tools" className="mt-6 flex flex-wrap gap-3">
            <button className={`rounded-full px-5 py-2 ${tab === 'bake' ? 'bg-brandBrown text-white' : 'border border-line'}`} aria-pressed={tab === 'bake'} onClick={() => setTab('bake')}>This coming bake</button>
            <button className={`rounded-full px-5 py-2 ${tab === 'deliveries' ? 'bg-brandBrown text-white' : 'border border-line'}`} aria-pressed={tab === 'deliveries'} onClick={() => setTab('deliveries')}>Deliveries</button>
            <button className={`rounded-full px-5 py-2 ${tab === 'calendar' ? 'bg-brandBrown text-white' : 'border border-line'}`} aria-pressed={tab === 'calendar'} onClick={() => setTab('calendar')}>Bake calendar</button>
            {session.reportsEnabled && <button className={`rounded-full px-5 py-2 ${tab === 'sales' ? 'bg-brandBrown text-white' : 'border border-line'}`} aria-pressed={tab === 'sales'} onClick={() => setTab('sales')}>Sales & customers</button>}
            <button className={`rounded-full px-5 py-2 ${tab === 'menu' ? 'bg-brandBrown text-white' : 'border border-line'}`} aria-pressed={tab === 'menu'} onClick={() => setTab('menu')}>Menu & photos</button>
            <button className={`rounded-full px-5 py-2 ${tab === 'stock' ? 'bg-brandBrown text-white' : 'border border-line'}`} aria-pressed={tab === 'stock'} onClick={() => setTab('stock')}>Stock check</button>
          </nav>
          {tab === 'calendar' && <BakeCalendar />}
          {tab === 'stock' && <StockCheck environment={session.environment} />}
          {tab === 'bake' && <BakeOrders />}
          {tab === 'deliveries' && <Suspense fallback={<p className="mt-8" role="status">Loading delivery tools…</p>}><Deliveries key={session.environment} environment={session.environment} /></Suspense>}
          {session.reportsEnabled && <div hidden={tab !== 'sales'}><SalesReport environment={session.environment} /></div>}
          <div hidden={tab !== 'menu'}><MenuPhotos environment={session.environment} /></div>
        </>}
      </section>
      <a href="/" className="text-sm underline underline-offset-4">View storefront</a>
    </div>
  </main>;
}
