"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Tenant, RentPeriod, PaymentTransaction, PaymentMethod, AllocationMode } from "@/types";
import { 
  Plus, 
  Receipt, 
  User, 
  History, 
  AlertCircle, 
  DollarSign, 
  Calendar,
  X,
  CreditCard,
  Layers,
  ArrowRight
} from "lucide-react";

export default function PaymentsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState<string>("");
  const [rentPeriods, setRentPeriods] = useState<RentPeriod[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<PaymentTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingLedger, setLoadingLedger] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Record Payment Modal Form State
  const [showModal, setShowModal] = useState(false);
  const [paymentTenantId, setPaymentTenantId] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 16)); // YYYY-MM-DDTHH:MM
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");
  const [remarks, setRemarks] = useState("");
  const [allocationMode, setAllocationMode] = useState<AllocationMode>("CHRONOLOGICAL");
  
  // Manual Allocation Form State
  const [tenantOutstandingPeriods, setTenantOutstandingPeriods] = useState<RentPeriod[]>([]);
  const [manualAllocations, setManualAllocations] = useState<{ [periodId: number]: string }>({});
  
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Load Initial Tenants
  async function loadInitialData() {
    try {
      setLoading(true);
      const tenantsData = await api.getTenants();
      setTenants(tenantsData);
      
      // Auto select first active tenant if available
      const firstActive = tenantsData.find(t => t.status === "ACTIVE");
      if (firstActive) {
        setSelectedTenantId(firstActive.id.toString());
      }
    } catch (err: any) {
      console.error(err);
      setError("Failed to load page data. Make sure backend is running.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInitialData();
  }, []);

  // Fetch Ledger for selected Tenant
  async function loadTenantLedger(tenantIdStr: string) {
    if (!tenantIdStr) {
      setRentPeriods([]);
      setPaymentHistory([]);
      return;
    }
    try {
      setLoadingLedger(true);
      const id = parseInt(tenantIdStr);
      const [periodsData, paymentsData] = await Promise.all([
        api.getTenantRentPeriods(id),
        api.getTenantPayments(id)
      ]);
      setRentPeriods(periodsData);
      setPaymentHistory(paymentsData);
    } catch (err: any) {
      console.error(err);
      alert("Failed to load tenant ledger: " + err.message);
    } finally {
      setLoadingLedger(false);
    }
  }

  useEffect(() => {
    loadTenantLedger(selectedTenantId);
  }, [selectedTenantId]);

  // Fetch outstanding periods for manual allocation if tenant selection in modal changes
  useEffect(() => {
    if (!paymentTenantId) {
      setTenantOutstandingPeriods([]);
      setManualAllocations({});
      return;
    }
    
    async function loadOutstanding() {
      try {
        const periods = await api.getTenantRentPeriods(parseInt(paymentTenantId));
        // Filter only unpaid or partially paid
        const outstanding = periods.filter(p => p.status !== "PAID");
        setTenantOutstandingPeriods(outstanding);
        
        // Initialize manual allocations state
        const initialAllocations: { [periodId: number]: string } = {};
        outstanding.forEach(p => {
          initialAllocations[p.id] = "";
        });
        setManualAllocations(initialAllocations);
      } catch (err) {
        console.error("Failed to load tenant periods", err);
      }
    }
    loadOutstanding();
  }, [paymentTenantId]);

  const handleManualAllocationChange = (periodId: number, val: string) => {
    setManualAllocations(prev => ({
      ...prev,
      [periodId]: val
    }));
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!paymentTenantId || !paymentAmount) {
      setFormError("Tenant selection and payment amount are required.");
      return;
    }

    const amountNum = parseFloat(paymentAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setFormError("Payment amount must be a positive number.");
      return;
    }

    let payloadManualAllocations: { rentPeriodId: number; amount: number }[] = [];

    if (allocationMode === "MANUAL") {
      // Validate manual allocations
      let sumAllocated = 0;
      for (const period of tenantOutstandingPeriods) {
        const val = manualAllocations[period.id];
        if (val && val.trim() !== "") {
          const valNum = parseFloat(val);
          if (isNaN(valNum) || valNum < 0) {
            setFormError(`Invalid allocation amount for period ${period.period}`);
            return;
          }
          if (valNum > period.balanceDue) {
            setFormError(`Allocation for ${period.period} ($${valNum}) exceeds balance due ($${period.balanceDue})`);
            return;
          }
          if (valNum > 0) {
            sumAllocated += valNum;
            payloadManualAllocations.push({
              rentPeriodId: period.id,
              amount: valNum
            });
          }
        }
      }

      if (Math.abs(sumAllocated - amountNum) > 0.01) {
        setFormError(`Sum of manual allocations ($${sumAllocated.toFixed(2)}) must exactly equal payment amount ($${amountNum.toFixed(2)})`);
        return;
      }
    }

    try {
      setSubmitting(true);
      await api.recordPayment({
        tenantId: parseInt(paymentTenantId),
        amount: amountNum,
        paymentDate: paymentDate ? new Date(paymentDate).toISOString() : undefined,
        paymentMethod,
        remarks: remarks || undefined,
        allocationMode,
        manualAllocations: allocationMode === "MANUAL" ? payloadManualAllocations : undefined
      });

      // Clear Form
      setPaymentTenantId("");
      setPaymentAmount("");
      setRemarks("");
      setAllocationMode("CHRONOLOGICAL");
      setShowModal(false);

      // Refresh data
      loadInitialData();
      loadTenantLedger(selectedTenantId);
    } catch (err: any) {
      setFormError(err.message || "Failed to record payment transaction.");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "PAID":
        return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
      case "PARTIALLY_PAID":
        return "bg-amber-500/10 text-amber-400 border border-amber-500/20";
      case "UNPAID":
      default:
        return "bg-rose-500/10 text-rose-400 border border-rose-500/20";
    }
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-zinc-400 text-sm">Loading ledger databases...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="max-w-md text-center bg-zinc-900/50 p-8 rounded-2xl border border-red-500/20 glass-card">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-white">Connection Error</h2>
          <p className="mt-2 text-zinc-400 text-sm">{error}</p>
          <button 
            onClick={loadInitialData}
            className="mt-6 rounded-lg bg-zinc-800 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-700 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Calculate selected tenant total outstanding dues
  const selectedTenantOutstanding = rentPeriods
    .filter(p => p.status !== "PAID")
    .reduce((sum, p) => sum + p.balanceDue, 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Payments & Dues</h1>
          <p className="text-zinc-400 text-sm mt-1">Track monthly due periods, allocate collections, and view ledger records.</p>
        </div>
        <button 
          onClick={() => {
            // Pre-fill modal with currently selected tenant
            setPaymentTenantId(selectedTenantId);
            setShowModal(true);
          }}
          className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition shadow-lg shadow-emerald-600/20 flex items-center gap-2 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Record Collection
        </button>
      </div>

      {/* Main Page Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Tenant Selector & Info */}
        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6 border border-zinc-800/80">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <User className="h-4 w-4 text-emerald-500" /> Select Tenant
            </h2>
            
            <select
              value={selectedTenantId}
              onChange={(e) => setSelectedTenantId(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
            >
              <option value="">-- Select a Tenant --</option>
              {tenants.map(tenant => (
                <option key={tenant.id} value={tenant.id}>
                  {tenant.name} ({tenant.status === "ACTIVE" ? "Active" : "Left"})
                </option>
              ))}
            </select>

            {/* Quick stats for selected tenant */}
            {selectedTenantId && (
              <div className="mt-6 pt-6 border-t border-zinc-800 space-y-4">
                <div className="bg-zinc-900/40 p-4 rounded-xl border border-zinc-800/50">
                  <span className="text-xs text-zinc-400 block font-semibold uppercase tracking-wider">Outstanding Balance</span>
                  <span className={`text-2xl font-extrabold mt-1 block ${selectedTenantOutstanding > 0 ? "text-rose-400 animate-pulse" : "text-emerald-400"}`}>
                    ${selectedTenantOutstanding.toFixed(2)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Ledger Lists */}
        <div className="lg:col-span-2 space-y-8">
          {selectedTenantId ? (
            <>
              {/* Rent Periods Grid (ledger) */}
              <div className="glass-card rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-6">
                  <Receipt className="h-5 w-5 text-emerald-500" />
                  <h2 className="text-lg font-bold text-white">Monthly Rent Ledger</h2>
                </div>

                {loadingLedger ? (
                  <div className="text-center py-12 text-zinc-500 text-sm">
                    Querying periods...
                  </div>
                ) : rentPeriods.length === 0 ? (
                  <div className="text-center py-12 text-zinc-500 text-sm">
                    No billing periods generated for this tenant.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-800/60 pb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                          <th className="py-2.5 pr-4">Period</th>
                          <th className="py-2.5 px-4 text-right">Rent Due</th>
                          <th className="py-2.5 px-4 text-right">Paid</th>
                          <th className="py-2.5 px-4 text-right">Balance Due</th>
                          <th className="py-2.5 pl-4 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/40">
                        {rentPeriods.map((period) => (
                          <tr key={period.id} className="text-sm font-medium hover:bg-zinc-800/5 transition">
                            <td className="py-3 pr-4 text-white">
                              {new Date(period.period + "-02").toLocaleDateString(undefined, { 
                                month: 'long', 
                                year: 'numeric' 
                              })}
                            </td>
                            <td className="py-3 px-4 text-right text-zinc-400">${period.rentDue.toFixed(2)}</td>
                            <td className="py-3 px-4 text-right text-emerald-400">${period.amountPaid.toFixed(2)}</td>
                            <td className={`py-3 px-4 text-right font-semibold ${period.balanceDue > 0 ? "text-rose-400" : "text-zinc-500"}`}>
                              ${period.balanceDue.toFixed(2)}
                            </td>
                            <td className="py-3 pl-4 text-right">
                              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${getStatusBadgeClass(period.status)}`}>
                                {period.status.replace("_", " ")}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Tenant Payment History */}
              <div className="glass-card rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-6">
                  <History className="h-5 w-5 text-emerald-500" />
                  <h2 className="text-lg font-bold text-white">Collection History</h2>
                </div>

                {loadingLedger ? (
                  <div className="text-center py-12 text-zinc-500 text-sm">
                    Querying transactions...
                  </div>
                ) : paymentHistory.length === 0 ? (
                  <div className="text-center py-12 text-zinc-500 text-sm">
                    No collections recorded for this tenant.
                  </div>
                ) : (
                  <div className="divide-y divide-zinc-800">
                    {paymentHistory.map((pmt) => (
                      <div key={pmt.id} className="py-4 flex justify-between items-center group first:pt-0 last:pb-0">
                        <div className="space-y-1">
                          <p className="text-sm font-bold text-white flex items-center gap-2">
                            <span>Amount Received: ${pmt.amount.toFixed(2)}</span>
                            <span className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full uppercase tracking-wider">
                              {pmt.paymentMethod}
                            </span>
                          </p>
                          <p className="text-xs text-zinc-400">
                            Recorded: {new Date(pmt.paymentDate).toLocaleString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                              hour: 'numeric',
                              minute: '2-digit'
                            })}
                          </p>
                          {pmt.remarks && (
                            <p className="text-xs text-zinc-500 italic">"{pmt.remarks}"</p>
                          )}
                        </div>
                        <button 
                          onClick={async () => {
                            try {
                              const allocations = await api.getPaymentAllocations(pmt.id);
                              alert("Payment Allocations:\n" + allocations.map(a => 
                                `- Allocated $${a.allocatedAmount.toFixed(2)} to ${a.rentPeriod.period}`
                              ).join("\n"));
                            } catch (err: any) {
                              alert("Failed: " + err.message);
                            }
                          }}
                          className="text-xs text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          Allocations <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-20 bg-zinc-900/10 rounded-2xl border border-zinc-800 glass-card">
              <Receipt className="h-12 w-12 text-zinc-650 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white">Select a tenant to view ledger</h3>
              <p className="text-sm text-zinc-500 mt-1 max-w-sm mx-auto">Please select a tenant from the left sidebar panel to load their monthly bill history and transaction ledgers.</p>
            </div>
          )}
        </div>

      </div>

      {/* Record Payment Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl glass-panel my-8 animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-850">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-emerald-500" /> Record Rent Collection
              </h2>
              <button 
                onClick={() => {
                  setShowModal(false);
                  setFormError(null);
                }}
                className="text-zinc-400 hover:text-white rounded-lg p-1 hover:bg-zinc-800/50 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleRecordPayment} className="p-6 space-y-4">
              {formError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg p-3 text-xs flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Select Tenant */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Select Tenant</label>
                <select
                  value={paymentTenantId}
                  onChange={(e) => setPaymentTenantId(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                  required
                >
                  <option value="">-- Choose Tenant --</option>
                  {tenants.filter(t => t.status === "ACTIVE").map(t => (
                    <option key={t.id} value={t.id}>{t.name} (Room {t.room.roomNumber})</option>
                  ))}
                </select>
              </div>

              {/* Amount */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Received Amount ($)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 text-sm">$</span>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-8 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              </div>

              {/* Method & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                  >
                    <option value="CASH">Cash</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                    <option value="UPI">UPI</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Date Received</label>
                  <input
                    type="datetime-local"
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
              </div>

              {/* Remarks */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Remarks (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Cleared June arrears"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              {/* Allocation Mode */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Allocation Mode</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm text-white cursor-pointer">
                    <input
                      type="radio"
                      name="allocMode"
                      checked={allocationMode === "CHRONOLOGICAL"}
                      onChange={() => setAllocationMode("CHRONOLOGICAL")}
                      className="accent-emerald-500"
                    />
                    <span>Auto (FIFO: Clear Oldest First)</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm text-white cursor-pointer">
                    <input
                      type="radio"
                      name="allocMode"
                      checked={allocationMode === "MANUAL"}
                      onChange={() => setAllocationMode("MANUAL")}
                      className="accent-emerald-500"
                    />
                    <span>Manual (Allocate Per Month)</span>
                  </label>
                </div>
              </div>

              {/* Manual Allocation Section */}
              {allocationMode === "MANUAL" && paymentTenantId && (
                <div className="space-y-3 bg-zinc-950/50 p-4 rounded-xl border border-zinc-800 max-h-48 overflow-y-auto">
                  <div className="flex items-center gap-1.5 mb-2 pb-1.5 border-b border-zinc-850">
                    <Layers className="h-4 w-4 text-emerald-500" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Allocate to Unpaid Months</span>
                  </div>
                  {tenantOutstandingPeriods.length === 0 ? (
                    <div className="text-xs text-zinc-500 italic">No unpaid rent periods found for this tenant.</div>
                  ) : (
                    <div className="space-y-3">
                      {tenantOutstandingPeriods.map(period => (
                        <div key={period.id} className="flex items-center justify-between gap-4 text-xs font-semibold">
                          <span className="text-zinc-300 min-w-[120px]">
                            {new Date(period.period + "-02").toLocaleDateString(undefined, { 
                              month: 'short', 
                              year: 'numeric' 
                            })} (Due: ${period.balanceDue.toFixed(2)})
                          </span>
                          <div className="relative flex-1">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500">$</span>
                            <input
                              type="number"
                              placeholder="0.00"
                              value={manualAllocations[period.id] || ""}
                              onChange={(e) => handleManualAllocationChange(period.id, e.target.value)}
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-6 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition"
                              min="0"
                              step="0.01"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-4 pt-4 border-t border-zinc-850">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setFormError(null);
                  }}
                  className="flex-1 rounded-xl bg-zinc-800 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {submitting ? "Recording..." : "Record Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
