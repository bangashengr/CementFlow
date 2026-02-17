
import React, { useState, useEffect } from 'react';
import { AppView, Truck, CompanyBooking, CustomerBooking, Recovery, Customer, LogEntry, CementBrand } from './types';
import AppSidebar from './components/AppSidebar';
import SplashView from './views/SplashView';
import DashboardView from './views/DashboardView';
import CompanyBookingView from './views/CompanyBookingView';
import DispatchPlanningView from './views/DispatchPlanningView';
import TransitMonitorView from './views/TransitMonitorView';
import ArrivalReportView from './views/ArrivalReportView';
import WarehouseControlView from './views/WarehouseControlView';
import WarehouseInstructionView from './views/WarehouseInstructionView';
import CrossDockView from './views/CrossDockView';
import SpotSaleView from './views/SpotSaleView';
import DirectDeliveryView from './views/DirectDeliveryView';
import UnloadStockView from './views/UnloadStockView';
import CustomerBookingView from './views/CustomerBookingView';
import TruckAssignmentView from './views/TruckAssignmentView';
import DeliveryMonitorView from './views/DeliveryMonitorView';
import DeliveryConfirmationView from './views/DeliveryConfirmationView';
import PaymentRecordView from './views/PaymentRecordView';
import RecoveryDashboardView from './views/RecoveryDashboardView';
import RecoveryEntryView from './views/RecoveryEntryView';
import ManagementHubView from './views/ManagementHubView';
import FinanceApprovalsView from './views/FinanceApprovalsView';
import VeoAnimateView from './views/VeoAnimateView';
import ReportsView from './views/ReportsView';

const App: React.FC = () => {
  const getInitialState = <T,>(key: string, defaultValue: T): T => {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : defaultValue;
  };

  const [currentView, setCurrentView] = useState<AppView>(AppView.SPLASH);
  const [startingTab, setStartingTab] = useState<string | null>(null);

  const [availableBags, setAvailableBags] = useState<Record<CementBrand, number>>(() => getInitialState('availableBags', {
    'Regular': 0,
    'OPC': 0,
    'SRC': 0,
    'Supreme': 0
  }));
  const [luckyBalance, setLuckyBalance] = useState<number>(() => getInitialState('luckyBalance', 0));
  const [logs, setLogs] = useState<LogEntry[]>(() => getInitialState('logs', []));
  const [trucks, setTrucks] = useState<Truck[]>(() => getInitialState('trucks', []));
  const [customers, setCustomers] = useState<Customer[]>(() => getInitialState('customers', []));
  const [companyBookings, setCompanyBookings] = useState<CompanyBooking[]>(() => getInitialState('companyBookings', []));
  const [customerBookings, setCustomerBookings] = useState<CustomerBooking[]>(() => getInitialState('customerBookings', []));
  const [recoveries, setRecoveries] = useState<Recovery[]>(() => getInitialState('recoveries', []));

  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('availableBags', JSON.stringify(availableBags));
    localStorage.setItem('luckyBalance', JSON.stringify(luckyBalance));
    localStorage.setItem('logs', JSON.stringify(logs));
    localStorage.setItem('trucks', JSON.stringify(trucks));
    localStorage.setItem('customers', JSON.stringify(customers));
    localStorage.setItem('companyBookings', JSON.stringify(companyBookings));
    localStorage.setItem('customerBookings', JSON.stringify(customerBookings));
    localStorage.setItem('recoveries', JSON.stringify(recoveries));
  }, [availableBags, luckyBalance, logs, trucks, customers, companyBookings, customerBookings, recoveries]);

  const navigate = (view: AppView, tab?: string) => {
    setStartingTab(tab || null);
    setCurrentView(view);
  };

  const handleResetSystem = () => {
    if (window.confirm("⚠️ CRITICAL: This will permanently delete all logs, bookings, trucks, and financial data. This cannot be undone. Proceed?")) {
      localStorage.clear();
      setAvailableBags({ 'Regular': 0, 'OPC': 0, 'SRC': 0, 'Supreme': 0 });
      setLuckyBalance(0);
      setLogs([]);
      setTrucks([]);
      setCustomers([]);
      setCompanyBookings([]);
      setCustomerBookings([]);
      setRecoveries([]);
      setCurrentView(AppView.SPLASH);
    }
  };

  const addLog = (truckNo: string, action: string, qty: number, details: string, type: LogEntry['type']) => {
    const newLog: LogEntry = {
      id: `l-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toLocaleString(),
      truckNo,
      action,
      qty: Math.max(0, qty),
      details,
      type
    };
    setLogs(prev => [newLog, ...prev]);
  };

  const handleConfirmArrival = (id: string, actualQty: number) => {
    const truck = trucks.find(t => t.id === id);
    if (!truck) return;

    let distributedBags = truck.bagsPerBooking;
    if (actualQty !== truck.bags && truck.bags > 0) {
      const ratio = actualQty / truck.bags;
      distributedBags = truck.bagsPerBooking.map(b => Math.round(b * ratio));
    }

    setTrucks(prev => prev.map(t => t.id === id ? {
      ...t,
      status: 'Loaded',
      bags: Math.max(0, actualQty),
      bagsPerBooking: distributedBags
    } : t));
    addLog(truck.number, 'Arrival', actualQty, 'Factory lifting confirmed at warehouse.', 'INBOUND');

    const remainingInTransit = trucks.filter(t => t.status === 'In Transit' && t.id !== id).length;
    if (remainingInTransit > 0) {
      navigate(AppView.TRANSIT_MONITOR);
    } else {
      navigate(AppView.DASHBOARD);
    }
  };

  const handleDirectDeliveryMapping = (truckId: string, assignments: { bookingId: string, qty: number, fromStock: boolean, brand: CementBrand }[]) => {
    const truck = trucks.find(t => t.id === truckId);
    if (!truck) return;

    let grossOutboundLoad = 0;

    assignments.forEach(a => {
      grossOutboundLoad += a.qty;
      const booking = customerBookings.find(b => b.id === a.bookingId);
      if (booking) {
        // Handle Stock Deduction if relevant
        if (a.fromStock) {
          setAvailableBags(prev => ({ ...prev, [a.brand]: Math.max(0, prev[a.brand] - a.qty) }));
          addLog(truck.number, 'Top-up', a.qty, `Loaded ${a.brand} from warehouse for stop: ${booking.name}`, 'INTERNAL');
        }

        setCustomerBookings(prev => prev.map(b => b.id === a.bookingId ? { ...b, assignedBags: b.assignedBags + a.qty, status: 'Pending Delivery' } : b));
        addLog(truck.number, 'Mapped', a.qty, `Payload linked to order ${booking.id} (${booking.name})`, 'OUTBOUND');
      }
    });

    setTrucks(prev => prev.map(t => t.id === truckId ? {
      ...t,
      status: 'Out for Delivery',
      bags: grossOutboundLoad,
      bookingIds: assignments.map(a => a.bookingId),
      brands: assignments.map(a => a.brand),
      destinations: assignments.map(a => {
        const b = customerBookings.find(cb => cb.id === a.bookingId);
        return b?.address || 'Direct Site';
      }),
      customerNames: assignments.map(a => {
        const b = customerBookings.find(cb => cb.id === a.bookingId);
        return b?.name || 'Customer';
      }),
      bagsPerBooking: assignments.map(a => a.qty)
    } : t));

    navigate(AppView.DELIVERY_MONITOR);
  };

  const handleSpotSaleFinalize = (sourceTruckId: string, saleData: any) => {
    const sourceTruck = trucks.find(t => t.id === sourceTruckId);
    if (!sourceTruck) return;

    // 1. Calculate the TOTAL qty going to this spot customer
    // Consists of assigned payload (on board) + matched brand top-ups (from floor)
    const stockAddonForMainBrand = saleData.stockAddons?.[saleData.brand] || 0;
    const totalQtyForCustomer = saleData.qty + stockAddonForMainBrand;

    const spotBooking: CustomerBooking = {
      id: `SPOT-${Math.floor(1000 + Math.random() * 9000)}`,
      type: 'EndUser',
      name: saleData.customerName,
      contactPerson: saleData.customerName,
      contactNo: saleData.customerPhone || 'N/A',
      address: saleData.deliveryAddress || 'Cash Sale Site',
      bagsRequired: totalQtyForCustomer,
      deliveredBags: 0,
      assignedBags: totalQtyForCustomer,
      ratePerBag: saleData.rate,
      brand: saleData.brand,
      paymentMode: saleData.paymentMode,
      paymentStatus: saleData.paymentMode === 'COD' ? 'COD_PENDING' : 'VERIFIED',
      partialAllowed: false,
      status: 'Pending Delivery'
    };

    setCustomerBookings(prev => [spotBooking, ...prev]);

    // Handle floor stock deduction for ALL addons (including other brands)
    const stockAddons = saleData.stockAddons || {};
    let totalStockAddedWeight = 0;
    Object.entries(stockAddons).forEach(([br, q]) => {
      const qty = q as number;
      if (qty > 0) {
        totalStockAddedWeight += qty;
        setAvailableBags(prev => ({ ...prev, [br]: Math.max(0, prev[br as CementBrand] - qty) }));
        addLog(sourceTruck.number, 'Inventory Top-up', qty, `Loaded ${br} from WH for spot fulfillment`, 'INTERNAL');
      }
    });

    if (saleData.deliveryMethod === 'SELF') {
      setTrucks(prev => prev.map(t => {
        if (t.id === sourceTruckId) {
          // Process current manifest to deduct SOLD physical qty
          let remainingToConsumeFromBoard = saleData.qty;
          const currentBags = [...t.bagsPerBooking];
          const currentIds = [...t.bookingIds];
          const currentCusts = [...t.customerNames];
          const currentDests = [...t.destinations];
          const currentBrands = [...t.brands];

          // Deduct from segments with matching brand
          for (let i = 0; i < currentBrands.length; i++) {
            if (currentBrands[i] === saleData.brand && remainingToConsumeFromBoard > 0) {
              const availableInSeg = currentBags[i];
              const deduct = Math.min(availableInSeg, remainingToConsumeFromBoard);
              currentBags[i] -= deduct;
              remainingToConsumeFromBoard -= deduct;
            }
          }

          // Clean up empty segments (where everything was sold)
          const validIndices = currentBags.map((b, i) => b > 0 ? i : -1).filter(i => i !== -1);
          const finalBags = validIndices.map(i => currentBags[i]);
          const finalIds = validIndices.map(i => currentIds[i]);
          const finalCusts = validIndices.map(i => currentCusts[i]);
          const finalDests = validIndices.map(i => currentDests[i]);
          const finalBrands = validIndices.map(i => currentBrands[i]);

          // Now add THE CONSOLIDATED Spot customer entry (Physical from Board + Stock Addon)
          finalIds.push(spotBooking.id);
          finalCusts.push(spotBooking.name);
          finalDests.push(spotBooking.address);
          finalBrands.push(saleData.brand);
          finalBags.push(totalQtyForCustomer);

          // Add any stock addons of OTHER brands as separate segments
          Object.entries(stockAddons).forEach(([br, q]) => {
            if (br !== saleData.brand && (q as number) > 0) {
              finalIds.push('XD-STOCK');
              finalCusts.push('Inventory Balance');
              finalDests.push(spotBooking.address);
              finalBrands.push(br as CementBrand);
              finalBags.push(q as number);
            }
          });

          return {
            ...t,
            status: 'Out for Delivery',
            bookingIds: finalIds,
            customerNames: finalCusts,
            destinations: finalDests,
            bagsPerBooking: finalBags,
            brands: finalBrands,
            bags: t.bags + totalStockAddedWeight
          };
        }
        return t;
      }));
      addLog(sourceTruck.number, 'Spot Sale Finalized', saleData.qty, `Self-delivery authorized for ${saleData.customerName}`, 'SALE');
      navigate(AppView.DELIVERY_MONITOR);
    } else {
      // Cross-Dock / Other Truck Logic...
      const targetTruckId = saleData.targetTruckId || `buyer-${Date.now()}`;
      if (saleData.isNewTruck) {
        const newTruck: Truck = {
          id: targetTruckId,
          number: saleData.targetTruckNo.toUpperCase(),
          type: 'Rented',
          capacity: totalQtyForCustomer,
          bags: totalQtyForCustomer,
          bookingIds: [spotBooking.id],
          customerNames: [spotBooking.name],
          destinations: [spotBooking.address],
          bagsPerBooking: [totalQtyForCustomer],
          brands: [saleData.brand],
          status: 'Out for Delivery'
        };
        setTrucks(prev => [newTruck, ...prev]);
      } else {
        setTrucks(prev => prev.map(t => t.id === targetTruckId ? {
          ...t,
          bags: t.bags + totalQtyForCustomer,
          status: 'Out for Delivery',
          bookingIds: [...t.bookingIds, spotBooking.id],
          customerNames: [...t.customerNames, spotBooking.name],
          destinations: [...t.destinations, spotBooking.address],
          bagsPerBooking: [...t.bagsPerBooking, totalQtyForCustomer],
          brands: [...t.brands, saleData.brand]
        } : t));
      }

      // Deduct from source
      setTrucks(prev => prev.map(t => {
        if (t.id === sourceTruckId) {
          const newBags = [...t.bagsPerBooking];
          const newBrands = [...t.brands];
          let toDeduct = saleData.qty;
          for (let i = 0; i < newBrands.length; i++) {
            if (newBrands[i] === saleData.brand && toDeduct > 0) {
              const d = Math.min(newBags[i], toDeduct);
              newBags[i] -= d;
              toDeduct -= d;
            }
          }
          const total = newBags.reduce((a, b) => a + b, 0);
          return { ...t, bags: total, bagsPerBooking: newBags, status: total === 0 ? 'Idle' : 'Loaded' };
        }
        return t;
      }));

      addLog(sourceTruck.number, 'Cross-Dock Spot', saleData.qty, `Transferred to customer vehicle for ${saleData.customerName}`, 'SALE');
      navigate(AppView.WAREHOUSE_CONTROL, 'Loaded');
    }
  };

  const handleUnloadStock = (id: string, brand: CementBrand, qty: number) => {
    let bagsLeftOnTruck = 0;
    setTrucks(prev => prev.map(t => {
      if (t.id === id) {
        const brandIdx = t.brands.indexOf(brand);
        if (brandIdx === -1) return t;

        const updatedBagsPerBooking = [...t.bagsPerBooking];
        const actualUnload = Math.min(qty, updatedBagsPerBooking[brandIdx]);
        updatedBagsPerBooking[brandIdx] = Math.max(0, updatedBagsPerBooking[brandIdx] - actualUnload);

        const newTotalBags = updatedBagsPerBooking.reduce((a, b) => a + b, 0);
        bagsLeftOnTruck = newTotalBags;

        let updatedBrands = [...t.brands];
        let updatedBookingIds = [...t.bookingIds];
        let finalBagsPerBooking = updatedBagsPerBooking;

        if (updatedBagsPerBooking[brandIdx] === 0) {
          updatedBrands.splice(brandIdx, 1);
          updatedBookingIds.splice(brandIdx, 1);
          finalBagsPerBooking.splice(brandIdx, 1);
        }

        return {
          ...t,
          bags: newTotalBags,
          status: newTotalBags === 0 ? 'Idle' : 'Loaded',
          brands: updatedBrands,
          bookingIds: updatedBookingIds,
          bagsPerBooking: finalBagsPerBooking
        };
      }
      return t;
    }));

    setAvailableBags(prev => ({ ...prev, [brand]: prev[brand] + qty }));
    addLog('WAREHOUSE', 'Unload', qty, `${brand} moved to warehouse stock from truck.`, 'INTERNAL');

    if (bagsLeftOnTruck === 0) {
      navigate(AppView.WAREHOUSE_CONTROL, 'Loaded');
    }
  };

  const handleCrossDock = (sourceId: string, targetId: string, brand: CementBrand, qty: number) => {
    const targetTruck = trucks.find(t => t.id === targetId);
    if (!targetTruck || (targetTruck.bags + qty > targetTruck.capacity)) {
      alert("Target truck capacity exceeded!");
      return;
    }

    setTrucks(prev => prev.map(t => {
      if (t.id === sourceId) {
        const brandIdx = t.brands.indexOf(brand);
        const updatedBagsPerBooking = [...t.bagsPerBooking];
        updatedBagsPerBooking[brandIdx] = Math.max(0, updatedBagsPerBooking[brandIdx] - qty);
        const newTotalBags = updatedBagsPerBooking.reduce((a, b) => a + b, 0);

        let updatedBrands = [...t.brands];
        let updatedBookingIds = [...t.bookingIds];
        let finalBagsPerBooking = updatedBagsPerBooking;

        if (updatedBagsPerBooking[brandIdx] === 0) {
          updatedBrands.splice(brandIdx, 1);
          updatedBookingIds.splice(brandIdx, 1);
          finalBagsPerBooking.splice(brandIdx, 1);
        }

        return {
          ...t,
          bags: newTotalBags,
          status: newTotalBags === 0 ? 'Idle' : 'Loaded',
          brands: updatedBrands,
          bookingIds: updatedBookingIds,
          bagsPerBooking: finalBagsPerBooking
        };
      }
      if (t.id === targetId) {
        const brandIdx = t.brands.indexOf(brand);
        let updatedBrands = [...t.brands];
        let updatedBookingIds = [...t.bookingIds];
        let updatedBagsPerBooking = [...(t.bagsPerBooking || [])];

        if (brandIdx !== -1) {
          updatedBagsPerBooking[brandIdx] += qty;
        } else {
          updatedBrands.push(brand);
          updatedBookingIds.push('XD-SOURCE');
          updatedBagsPerBooking.push(qty);
        }

        return {
          ...t,
          bags: t.bags + qty,
          status: 'Loaded',
          brands: updatedBrands,
          bookingIds: updatedBookingIds,
          bagsPerBooking: updatedBagsPerBooking
        };
      }
      return t;
    }));
    addLog('LOGISTICS', 'Cross-Dock', qty, `Inter-vehicle transfer of ${brand}.`, 'INTERNAL');
    navigate(AppView.WAREHOUSE_CONTROL, 'Loaded');
  };

  const handleConfirmDispatch = (truckId: string, selectedAssignments: any[]) => {
    const totalLoad = selectedAssignments.reduce((acc, a) => acc + a.bags, 0);
    const truck = trucks.find(t => t.id === truckId);
    if (!truck) return;

    selectedAssignments.forEach(a => {
      const b = customerBookings.find(cb => cb.id === a.bookingId);
      if (b) {
        if (a.fromStock) {
          setAvailableBags(prev => ({ ...prev, [b.brand]: Math.max(0, prev[b.brand] - a.bags) }));
        }
        setCustomerBookings(prev => prev.map(cb => cb.id === a.bookingId ? { ...cb, assignedBags: cb.assignedBags + a.bags, status: 'Pending Delivery' } : cb));
        addLog(truck.number, 'Dispatch', a.bags, `Fulfillment for ${a.bookingName} (${b.brand})`, 'OUTBOUND');
      }
    });

    setTrucks(prev => prev.map(t => t.id === truckId ? {
      ...t,
      status: 'Out for Delivery',
      bags: totalLoad,
      bookingIds: selectedAssignments.map(a => a.bookingId),
      destinations: selectedAssignments.map(a => a.bookingAddress),
      customerNames: selectedAssignments.map(a => a.bookingName),
      bagsPerBooking: selectedAssignments.map(a => a.bags),
      brands: selectedAssignments.map(a => a.brand)
    } : t));

    navigate(AppView.DELIVERY_MONITOR);
  };

  const handleConfirmDelivery = (tId: string, selectedBookingId: string, deliveredQty: number, damagedQty: number = 0) => {
    const truck = trucks.find(t => t.id === tId);
    if (!truck) return;

    setCustomerBookings(prev => prev.map(b => {
      if (b.id === selectedBookingId) {
        const totalValue = deliveredQty * b.ratePerBag;
        if (b.paymentMode === 'Credit') {
          setCustomers(prevC => prevC.map(c => c.name === b.name ? { ...c, currentBalance: c.currentBalance + totalValue } : c));
        }
        addLog(truck.number, 'SALE', deliveredQty, `Delivered ${b.brand} to ${b.name}`, 'SALE');
        return {
          ...b,
          deliveredBags: b.deliveredBags + deliveredQty,
          deliveryDate: new Date().toISOString().split('T')[0],
          paymentStatus: b.paymentMode === 'COD' ? 'COD_PENDING' : b.paymentStatus,
          status: (b.deliveredBags + deliveredQty) >= b.bagsRequired ? 'Closed' : 'Open'
        };
      }
      return b;
    }));

    setTrucks(prev => prev.map(t => {
      if (t.id === tId) {
        const idx = t.bookingIds.indexOf(selectedBookingId);
        const remainingBookings = t.bookingIds.filter(id => id !== selectedBookingId);
        if (remainingBookings.length === 0) {
          return { ...t, status: 'Idle', bags: 0, bookingIds: [], destinations: [], customerNames: [], bagsPerBooking: [], brands: [] };
        } else {
          const newDests = [...t.destinations];
          const newCusts = [...t.customerNames];
          const newBags = [...(t.bagsPerBooking || [])];
          const newBrands = [...t.brands];
          newDests.splice(idx, 1);
          newCusts.splice(idx, 1);
          newBags.splice(idx, 1);
          newBrands.splice(idx, 1);
          return { ...t, bookingIds: remainingBookings, destinations: newDests, customerNames: newCusts, bagsPerBooking: newBags, brands: newBrands, bags: Math.max(0, t.bags - deliveredQty - damagedQty) };
        }
      }
      return t;
    }));

    setActiveId(selectedBookingId);
    navigate(AppView.PAYMENT_RECORD);
  };

  const handleApprovePayment = (type: 'BOOKING' | 'RECOVERY', id: string, action: 'APPROVE' | 'REJECT') => {
    if (type === 'BOOKING') {
      setCustomerBookings(prev => prev.map(b => {
        if (b.id === id) {
          if (action === 'APPROVE') {
            addLog('FINANCE', 'Verified', b.deliveredBags, `Payment cleared for Order #${b.id}`, 'SALE');
            return { ...b, paymentStatus: 'VERIFIED' as const };
          }
          return { ...b, paymentStatus: 'REJECTED' as const };
        }
        return b;
      }));
    } else {
      setRecoveries(prev => prev.map(r => {
        if (r.id === id) {
          if (action === 'APPROVE') {
            setCustomers(prevC => prevC.map(c => c.id === r.customerId ? { ...c, currentBalance: Math.max(0, c.currentBalance - r.amount) } : c));
            addLog('FINANCE', 'Recovery', 0, `Recovery approved for ${r.customerName}`, 'SALE');
            return { ...r, status: 'VERIFIED' as const };
          }
          return { ...r, status: 'REJECTED' as const };
        }
        return r;
      }));
    }
  };

  const handleSaveCompanyBooking = (newBookings: CompanyBooking[]) => {
    setCompanyBookings(prev => [...newBookings, ...prev]);
    addLog('SYSTEM', 'Quota Entry', newBookings.reduce((a, b) => a + b.bags, 0), `Registered ${newBookings.length} new factory quotas`, 'INBOUND');
  };

  const handleUpdateCompanyBooking = (updated: CompanyBooking) => {
    setCompanyBookings(prev => prev.map(b => b.id === updated.id ? updated : b));
  };

  const handleBatchDispatchFinalize = (fleetAssignments: { truckId: string, segments: { bookingId: string, brand: CementBrand, bags: number }[] }[]) => {
    fleetAssignments.forEach(fa => {
      const truck = trucks.find(t => t.id === fa.truckId);
      if (!truck) return;

      fa.segments.forEach(seg => {
        setCompanyBookings(prev => prev.map(b => b.id === seg.bookingId ? { ...b, assignedBags: b.assignedBags + seg.bags } : b));
      });

      setTrucks(prev => prev.map(t => t.id === fa.truckId ? {
        ...t,
        status: 'In Transit',
        bags: fa.segments.reduce((a, s) => a + s.bags, 0),
        bookingIds: fa.segments.map(s => s.bookingId),
        brands: fa.segments.map(s => s.brand),
        bagsPerBooking: fa.segments.map(s => s.bags),
        destinations: ['Warehouse - Qutbal'],
        customerNames: ['Factory Lift']
      } : t));

      addLog(truck.number, 'Lifting Started', fa.segments.reduce((a, s) => a + s.bags, 0), `Dispatched for factory lift from ${fa.segments.length} quotas`, 'INBOUND');
    });
    navigate(AppView.TRANSIT_MONITOR);
  };

  const handleUpdateCustomerBooking = (updated: CustomerBooking) => {
    setCustomerBookings(prev => prev.map(b => b.id === updated.id ? updated : b));
  };

  const handleUpdateTruck = (updated: Truck) => {
    setTrucks(prev => prev.map(t => t.id === updated.id ? updated : t));
  };

  const handleUpdateCustomer = (updated: Customer) => {
    setCustomers(prev => prev.map(c => c.id === updated.id ? updated : c));
  };

  const withLayout = (Component: React.ReactNode) => (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50">
      <AppSidebar currentView={currentView} onNavigate={navigate} />
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        {Component}
      </main>
    </div>
  );

  const renderView = () => {
    switch (currentView) {
      case AppView.SPLASH: return <SplashView onEnter={() => navigate(AppView.DASHBOARD)} />;
      case AppView.DASHBOARD: return withLayout(<DashboardView trucks={trucks} availableBags={availableBags} luckyBalance={luckyBalance} onNavigate={navigate} />);
      case AppView.COMPANY_BOOKING: return withLayout(<CompanyBookingView bookings={companyBookings} onSave={handleSaveCompanyBooking} onUpdate={handleUpdateCompanyBooking} onManageDispatch={(id) => { setActiveId(id); navigate(AppView.DISPATCH_PLANNING); }} />);
      case AppView.DISPATCH_PLANNING: return withLayout(<DispatchPlanningView currentBookingId={activeId} allCompanyBookings={companyBookings} idleTrucks={trucks.filter(t => t.status === 'Idle' && t.capacity >= 1200)} onFinalizeBatch={handleBatchDispatchFinalize} />);
      case AppView.TRANSIT_MONITOR: return withLayout(<TransitMonitorView trucks={trucks.filter(t => t.status === 'In Transit')} onArrive={(t) => { setActiveId(t.id); navigate(AppView.ARRIVAL_REPORT); }} />);
      case AppView.ARRIVAL_REPORT: return withLayout(<ArrivalReportView truck={trucks.find(t => t.id === activeId) || null} onConfirm={handleConfirmArrival} />);
      case AppView.WAREHOUSE_CONTROL: return withLayout(<WarehouseControlView initialTab={startingTab as any} trucks={trucks} customers={customers} pendingBookings={customerBookings} availableBags={availableBags} onInstruct={(t) => { setActiveId(t.id); navigate(AppView.WAREHOUSE_INSTRUCTION); }} onFulfillBooking={(b) => { setActiveId(b.id); navigate(AppView.TRUCK_ASSIGNMENT); }} onUpdateBooking={handleUpdateCustomerBooking} onNavigate={navigate} />);
      case AppView.WAREHOUSE_INSTRUCTION: return withLayout(<WarehouseInstructionView truck={trucks.find(t => t.id === activeId) || null} onAction={(view) => navigate(view)} />);
      case AppView.UNLOAD_STOCK: return withLayout(<UnloadStockView truck={trucks.find(t => t.id === activeId) || null} onConfirm={handleUnloadStock} onCancel={() => navigate(AppView.WAREHOUSE_CONTROL, 'Loaded')} />);
      case AppView.CROSS_DOCK: return withLayout(<CrossDockView fromTruck={trucks.find(t => t.id === activeId) || null} atWarehouse={trucks.filter(t => t.id !== activeId)} onConfirm={handleCrossDock} />);
      case AppView.SPOT_SALE: return withLayout(<SpotSaleView truck={trucks.find(t => t.id === activeId) || null} idleTrucks={trucks.filter(t => t.status === 'Idle' && t.id !== activeId)} availableStock={availableBags} onFinalize={handleSpotSaleFinalize} />);
      case AppView.DIRECT_DELIVERY: return withLayout(<DirectDeliveryView truck={trucks.find(t => t.id === activeId) || null} bookings={customerBookings} availableStock={availableBags} onConfirm={handleDirectDeliveryMapping} />);
      case AppView.CUSTOMER_BOOKING: return withLayout(<CustomerBookingView availableStock={availableBags} customers={customers} onSave={(bookings) => { setCustomerBookings(prev => [...bookings, ...prev]); navigate(AppView.WAREHOUSE_CONTROL, 'Monitor'); }} />);
      case AppView.TRUCK_ASSIGNMENT: return withLayout(<TruckAssignmentView initialBooking={customerBookings.find(b => b.id === activeId) || null} availableStock={availableBags} idleTrucks={trucks.filter(t => t.status === 'Idle')} loadedTrucks={trucks.filter(t => t.status === 'Loaded')} allOpenBookings={customerBookings.filter(b => b.status === 'Open' && (b.bagsRequired - b.assignedBags) > 0)} onAssign={handleConfirmDispatch} onUnloadExcess={handleUnloadStock} />);
      case AppView.DELIVERY_MONITOR: return withLayout(<DeliveryMonitorView trucks={trucks.filter(t => t.status === 'Out for Delivery')} onConfirm={(t) => { setActiveId(t.id); navigate(AppView.DELIVERY_CONFIRMATION); }} />);
      case AppView.DELIVERY_CONFIRMATION: return withLayout(<DeliveryConfirmationView truck={trucks.find(t => t.id === activeId) || null} customerBookings={customerBookings} onConfirm={handleConfirmDelivery} />);
      case AppView.PAYMENT_RECORD: return withLayout(<PaymentRecordView booking={customerBookings.find(b => b.id === activeId) || null} onSave={(data) => { navigate(AppView.DASHBOARD); }} />);
      case AppView.RECOVERY_DASHBOARD: return withLayout(<RecoveryDashboardView customers={customers} onInitiateRecovery={(c) => { setActiveId(c.id); navigate(AppView.RECOVERY_DASHBOARD); }} />);
      case AppView.FINANCE_APPROVALS: return withLayout(<FinanceApprovalsView bookings={customerBookings} recoveries={recoveries} onApprove={handleApprovePayment} />);
      case AppView.MANAGEMENT_HUB: return withLayout(<ManagementHubView trucks={trucks} customers={customers} logs={logs} bookings={customerBookings} recoveries={recoveries} onAddTruck={(t) => setTrucks(prev => [t, ...prev])} onUpdateTruck={handleUpdateTruck} onAddCustomer={(c) => setCustomers(prev => [c, ...prev])} onUpdateCustomer={handleUpdateCustomer} onApprovePayment={handleApprovePayment} onReset={handleResetSystem} />);
      case AppView.REPORTS: return withLayout(<ReportsView onNavigate={navigate} />);
      default: return withLayout(<DashboardView trucks={trucks} availableBags={availableBags} luckyBalance={luckyBalance} onNavigate={navigate} />);
    }
  };

  return <div className="antialiased text-slate-900">{renderView()}</div>;
};

export default App;
