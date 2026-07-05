import { 
  Room, 
  Tenant, 
  RentPeriod, 
  PaymentTransaction, 
  PaymentAllocation, 
  DashboardSummary,
  RoomStatus,
  TenantStatus,
  PaymentMethod,
  AllocationMode
} from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `API error: ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export const api = {
  // Rooms
  async getRooms(): Promise<Room[]> {
    const res = await fetch(`${API_BASE_URL}/rooms`);
    return handleResponse<Room[]>(res);
  },

  async createRoom(data: { floorNumber: number; roomNumber: string; baseRent: number }): Promise<Room> {
    const res = await fetch(`${API_BASE_URL}/rooms`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse<Room>(res);
  },

  async updateRoom(id: number, data: { floorNumber: number; roomNumber: string; baseRent: number }): Promise<Room> {
    const res = await fetch(`${API_BASE_URL}/rooms/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse<Room>(res);
  },

  // Tenants
  async getTenants(status?: TenantStatus): Promise<Tenant[]> {
    const url = status ? `${API_BASE_URL}/tenants?status=${status}` : `${API_BASE_URL}/tenants`;
    const res = await fetch(url);
    return handleResponse<Tenant[]>(res);
  },

  async createTenant(data: { 
    name: string; 
    email?: string; 
    phone?: string; 
    rentStartDate: string; 
    roomId: number 
  }): Promise<Tenant> {
    const res = await fetch(`${API_BASE_URL}/tenants`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse<Tenant>(res);
  },

  async markTenantAsLeft(id: number): Promise<Tenant> {
    const res = await fetch(`${API_BASE_URL}/tenants/${id}/left`, {
      method: "PUT",
    });
    return handleResponse<Tenant>(res);
  },

  async getTenantRentPeriods(id: number): Promise<RentPeriod[]> {
    const res = await fetch(`${API_BASE_URL}/tenants/${id}/rent-periods`);
    return handleResponse<RentPeriod[]>(res);
  },

  async triggerBilling(): Promise<string> {
    const res = await fetch(`${API_BASE_URL}/tenants/trigger-billing`, {
      method: "POST",
    });
    if (!res.ok) {
      throw new Error(await res.text());
    }
    return res.text();
  },

  // Payments
  async getPayments(): Promise<PaymentTransaction[]> {
    const res = await fetch(`${API_BASE_URL}/payments`);
    return handleResponse<PaymentTransaction[]>(res);
  },

  async getTenantPayments(tenantId: number): Promise<PaymentTransaction[]> {
    const res = await fetch(`${API_BASE_URL}/payments/tenant/${tenantId}`);
    return handleResponse<PaymentTransaction[]>(res);
  },

  async getPaymentAllocations(transactionId: number): Promise<PaymentAllocation[]> {
    const res = await fetch(`${API_BASE_URL}/payments/${transactionId}/allocations`);
    return handleResponse<PaymentAllocation[]>(res);
  },

  async recordPayment(data: {
    tenantId: number;
    amount: number;
    paymentDate?: string;
    paymentMethod?: PaymentMethod;
    remarks?: string;
    allocationMode: AllocationMode;
    manualAllocations?: { rentPeriodId: number; amount: number }[];
  }): Promise<PaymentTransaction> {
    const res = await fetch(`${API_BASE_URL}/payments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse<PaymentTransaction>(res);
  },

  async getDashboardSummary(): Promise<DashboardSummary> {
    const res = await fetch(`${API_BASE_URL}/payments/dashboard-summary`);
    return handleResponse<DashboardSummary>(res);
  }
};
