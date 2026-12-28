'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import Navbar from './Navbar';
import OrderDrawer from './OrderDrawer';

const OrderContext = createContext(null);
const DRAFT_KEY = 'folki-order-draft';

export function usePublicOrder() {
  const context = useContext(OrderContext);
  if (!context) throw new Error('usePublicOrder must be used inside PublicShell.');
  return context;
}

export default function PublicShell({ data, children }) {
  const [selection, setSelection] = useState({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const availableIds = useMemo(() => new Set(data.services.map((service) => String(service.id))), [data.services]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}');
      const valid = Object.fromEntries(
        Object.entries(saved).filter(([id, quantity]) => availableIds.has(id) && Number.isInteger(quantity) && quantity > 0),
      );
      // localStorage is read after hydration to keep server and first-client markup identical.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelection(valid);
    } catch (error) {
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        console.warn('Draf reservasi lokal tidak dapat dihapus.');
      }
      console.warn('Draf reservasi lokal tidak dapat dibaca.', error);
    }
  }, [availableIds]);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(selection));
    } catch (error) {
      console.warn('Draf reservasi tidak dapat disimpan di browser.', error);
    }
  }, [selection]);

  function resetOrder() {
    setSelection({});
    setDrawerOpen(false);
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch (error) {
      console.warn('Draf reservasi lokal tidak dapat dihapus.', error);
    }
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}`);
    window.scrollTo(0, 0);
  }

  const contextValue = useMemo(() => ({
    selection,
    setSelection,
    openOrder: () => setDrawerOpen(true),
  }), [selection]);

  const itemCount = Object.values(selection).reduce((total, quantity) => total + quantity, 0);

  return (
    <OrderContext.Provider value={contextValue}>
      <Navbar
        brandName={data.settings.brandName}
        cityTag={data.settings.cityTag}
        itemCount={itemCount}
        onReserve={() => setDrawerOpen(true)}
      />
      {children}
      {drawerOpen && <OrderDrawer data={data} open onClose={() => setDrawerOpen(false)} selection={selection} setSelection={setSelection} onWhatsappHandoff={resetOrder} />}
    </OrderContext.Provider>
  );
}
