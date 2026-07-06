export type RoomStatus = "VACANT" | "OCCUPIED";
export type TenantStatus = "ACTIVE" | "LEFT";
export type RentPeriodStatus = "UNPAID" | "PARTIALLY_PAID" | "PAID";
export type PaymentMethod = "CASH" | "BANK_TRANSFER" | "UPI" | "OTHER";
export type AllocationMode = "CHRONOLOGICAL" | "MANUAL";

export interface Room {
  id: number;
  floorNumber: number;
  roomNumber: string;
  baseRent: number;
  status: RoomStatus;
}

export interface Tenant {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  rentStartDate: string;
  rentEndDate: string | null;
  status: TenantStatus;
  room: Room;
}

export interface RentPeriod {
  id: number;
  tenant: Tenant;
  room: Room;
  period: string; // YYYY-MM
  roomRent: number;
  electricityUnits: number | null;
  electricityRate: number | null;
  electricityDue: number;
  waterDue: number;
  rentDue: number;
  amountPaid: number;
  balanceDue: number;
  status: RentPeriodStatus;
}

export interface PaymentTransaction {
  id: number;
  tenant: Tenant;
  amount: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  remarks: string | null;
}

export interface PaymentAllocation {
  id: number;
  paymentTransaction: PaymentTransaction;
  rentPeriod: RentPeriod;
  allocatedAmount: number;
}

export interface DashboardSummary {
  totalRooms: number;
  occupiedRooms: number;
  vacantRooms: number;
  activeTenants: number;
  totalOutstandingDues: number;
  monthlyCollection: number;
}

export interface WaterPurchase {
  id: number;
  purchaseDate: string;
  cost: number;
  quantity: number;
  vendorName: string | null;
  remarks: string | null;
}

export interface WaterDistribution {
  id: number;
  tenant: Tenant;
  distributionDate: string;
  vesselSize: string;
  price: number;
  quantity: number;
  totalCost: number;
  remarks: string | null;
}
