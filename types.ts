
export interface TrackingStep {
  status: string;
  location: string;
  timestamp: string;
  handlerName: string;
  handlerPhone: string;
  hubPhone: string;
  description: string;
}

export interface Parcel {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  amount: number;
  exchange: 'Yes' | 'No';
  weight: string;
  note: string;
  status: 'In Transit' | 'Delivered' | 'Pending' | 'Returned' | 'Partial Delivery' | 'Paid' | 'Hold';
  createdAt: string;
  trackingHistory: TrackingStep[];
}

export type PaymentMethodType = 'Bank' | 'Mobile Banking' | 'Cash';

export interface PaymentMethod {
  id: string;
  type: PaymentMethodType;
  label: string;
  // Bank fields
  bankName?: string;
  accountName?: string;
  accountNumber?: string;
  branchName?: string;
  routingNo?: string;
  // Mobile Banking fields
  provider?: 'bKash' | 'Rocket' | 'Nagad';
  mobileNumber?: string;
  // Cash fields
  note?: string;
}

export interface Transaction {
  id: string;
  type: 'Top-up' | 'Withdrawal' | 'Order Income' | 'Charge';
  amount: number;
  method?: string;
  status: 'Completed' | 'Pending' | 'Failed';
  timestamp: string;
  note?: string;
}

export interface UserProfile {
  merchantId: string;
  name: string;
  shopName: string;
  phone: string;
  contactNumber: string;
  email: string;
  address: string;
  businessType: string;
  website: string;
  joinedAt: string;
  balance: number;
  pickupMode: string;
  defaultPaymentMethod: string;
  paymentMethods: PaymentMethod[];
  transactions: Transaction[];
}
