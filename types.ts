
export enum AppView {
  SPLASH = 'SPLASH',
  DASHBOARD = 'DASHBOARD',
  COMPANY_BOOKING = 'COMPANY_BOOKING',
  DISPATCH_PLANNING = 'DISPATCH_PLANNING',
  TRANSIT_MONITOR = 'TRANSIT_MONITOR',
  ARRIVAL_REPORT = 'ARRIVAL_REPORT',
  WAREHOUSE_CONTROL = 'WAREHOUSE_CONTROL',
  WAREHOUSE_INSTRUCTION = 'WAREHOUSE_INSTRUCTION',
  CROSS_DOCK = 'CROSS_DOCK',
  SPOT_SALE = 'SPOT_SALE',
  DIRECT_DELIVERY = 'DIRECT_DELIVERY',
  UNLOAD_STOCK = 'UNLOAD_STOCK',
  DISPATCH_FROM_STOCK = 'DISPATCH_FROM_STOCK',
  CUSTOMER_BOOKING = 'CUSTOMER_BOOKING',
  TRUCK_ASSIGNMENT = 'TRUCK_ASSIGNMENT',
  DELIVERY_MONITOR = 'DELIVERY_MONITOR',
  DELIVERY_CONFIRMATION = 'DELIVERY_CONFIRMATION',
  PAYMENT_RECORD = 'PAYMENT_RECORD',
  RECOVERY_DASHBOARD = 'RECOVERY_DASHBOARD',
  REPORTS = 'REPORTS',
  MANAGEMENT_HUB = 'MANAGEMENT_HUB',
  VEO_ANIMATE = 'VEO_ANIMATE',
  ASSIGN_STOCK = 'ASSIGN_STOCK',
  ASSIGN_TRUCK = 'ASSIGN_TRUCK',
  FINANCE_APPROVALS = 'FINANCE_APPROVALS'
}

export type TruckType = 'Self' | 'Rented';
export type PaymentStatus = 'UNPAID' | 'COD_PENDING' | 'AWAITING_VERIFICATION' | 'VERIFIED' | 'REJECTED' | 'PAID';
export type CementBrand = 'Regular' | 'OPC' | 'SRC' | 'Supreme';

export interface Truck {
  id: string;
  number: string;
  type: TruckType;
  capacity: number;
  bags: number;
  bookingIds: string[]; // Support multiple bookings per truck
  status: 'In Transit' | 'Loaded' | 'Out for Delivery' | 'Arrived' | 'Completed' | 'Idle';
  driverName?: string;
  driverContact?: string;
  destinations: string[]; // Track multiple stops
  customerNames: string[]; // Names of customers in the load
  bagsPerBooking: number[]; // Track quantity per stop
  brands: CementBrand[]; // Brand per booking segment
}

export interface Customer {
  id: string;
  name: string;
  contactPerson: string;
  contactNo: string;
  address: string;
  type: 'Dealer' | 'Client' | 'Site' | 'EndUser';
  creditLimit: number;
  creditDays: number; // Allowed days for credit
  currentBalance: number;
}

export interface CustomerBooking {
  id: string;
  type: 'Dealer' | 'Client' | 'Site' | 'EndUser';
  name: string;
  contactPerson: string;
  contactNo: string;
  address: string;
  bagsRequired: number;
  deliveredBags: number;
  assignedBags: number;
  ratePerBag: number;
  brand: CementBrand;
  paymentMode: 'COD' | 'Online' | 'Cheque' | 'Credit';
  paymentStatus: PaymentStatus;
  paymentProofUrl?: string;
  transactionId?: string;
  chequeNo?: string;
  bankName?: string;
  deliveryDate?: string; // Tracks aging for credit
  partialAllowed: boolean;
  status: 'Open' | 'Pending Delivery' | 'Closed';
}

export interface LogEntry {
  id: string;
  timestamp: string;
  truckNo: string;
  action: string;
  qty: number;
  details: string;
  type: 'INBOUND' | 'INTERNAL' | 'OUTBOUND' | 'SALE';
}

export interface Recovery {
  id: string;
  customerId: string;
  customerName: string;
  amount: number;
  date: string;
  mode: 'Cash' | 'Online' | 'Cheque';
  status: PaymentStatus;
  proofUrl?: string;
  transactionId?: string;
  chequeNo?: string;
  bankName?: string;
  days?: number;
  priority?: 'Urgent' | 'Normal';
}

export interface CompanyBooking {
  id: string;
  date: string;
  tons: number;
  bags: number;
  brand: CementBrand;
  remarks: string;
  assignedBags: number;
  source: 'Self' | 'Other';
  entityName?: string;
}

export interface Assignment {
  id: string;
  bookingId: string;
  truckId: string;
  source: 'Stock' | 'Truck' | 'Loaded';
  bags: number;
  brand: CementBrand;
  status: string;
}
