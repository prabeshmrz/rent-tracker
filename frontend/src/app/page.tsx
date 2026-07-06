"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { DashboardSummary, PaymentTransaction } from "@/types";
import { 
  Building2, 
  Users, 
  Wallet, 
  AlertCircle, 
  ArrowRight,
  TrendingUp,
  Receipt
} from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        setLoading(true);
        const [sumData, payData] = await Promise.all([
          api.getDashboardSummary(),
          api.getPayments()
        ]);
        setSummary(sumData);
        setPayments(payData.slice(0, 5)); // Show top 5 recent payments
      } catch (err: any) {
        console.error(err);
        setError("Failed to load dashboard data. Please ensure the backend server is running.");
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-zinc-400 text-sm">Loading dashboard analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="max-w-md text-center bg-zinc-900/50 p-8 rounded-2xl border border-red-500/20 glass-card">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4 animate-bounce" />
          <h2 className="text-lg font-semibold text-white">Connection Error</h2>
          <p className="mt-2 text-zinc-400 text-sm">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-6 rounded-lg bg-zinc-800 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-700 transition"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  const occupancyRate = summary && summary.totalRooms > 0 
    ? Math.round((summary.occupiedRooms / summary.totalRooms) * 100) 
    : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Dashboard Overview</h1>
          <p className="text-zinc-400 text-sm mt-1">Real-time metrics, rental dues, and collection ledgers.</p>
        </div>
        <button 
          onClick={async () => {
            try {
              await api.triggerBilling();
              alert("Rent bills updated/generated for the current month!");
              window.location.reload();
            } catch (err: any) {
              alert("Error: " + err.message);
            }
          }}
          className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-all duration-200 shadow-lg shadow-emerald-600/20 flex items-center gap-2 cursor-pointer"
        >
          <Receipt className="h-4 w-4" />
          Update Rent Periods
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Collections */}
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Monthly Collections</span>
            <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
              <Wallet className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold text-white">Rs. {summary?.monthlyCollection.toFixed(2) || "0.00"}</span>
            <div className="mt-2 flex items-center gap-1 text-xs text-emerald-400">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Current Calendar Month</span>
            </div>
          </div>
        </div>

        {/* Outstanding Dues */}
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-rose-500/5 rounded-full blur-2xl group-hover:bg-rose-500/10 transition-all"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Total Outstanding</span>
            <div className="rounded-lg bg-rose-500/10 p-2 text-rose-400">
              <AlertCircle className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold text-white">Rs. {summary?.totalOutstandingDues.toFixed(2) || "0.00"}</span>
            <div className="mt-2 flex items-center gap-1 text-xs text-rose-400">
              <span>All active/historical periods</span>
            </div>
          </div>
        </div>

        {/* Room Occupancy */}
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-all"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Room Occupancy</span>
            <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400">
              <Building2 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-white">{occupancyRate}%</span>
              <span className="text-xs text-zinc-400">({summary?.occupiedRooms}/{summary?.totalRooms} rooms)</span>
            </div>
            <div className="mt-3 w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-blue-500 h-1.5 rounded-full transition-all duration-500" 
                style={{ width: `${occupancyRate}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Active Tenants */}
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-violet-500/5 rounded-full blur-2xl group-hover:bg-violet-500/10 transition-all"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Active Tenants</span>
            <div className="rounded-lg bg-violet-500/10 p-2 text-violet-400">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold text-white">{summary?.activeTenants || 0}</span>
            <div className="mt-2 text-xs text-zinc-400">
              <span>Currently registered tenants</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Collections and Room Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Payments list */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-white">Recent Collections</h2>
              <p className="text-xs text-zinc-400 mt-0.5">Lump-sum payments cleared chronologically.</p>
            </div>
            <Link 
              href="/payments"
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 hover:underline"
            >
              View ledger <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {payments.length === 0 ? (
            <div className="text-center py-12 text-zinc-500 text-sm">
              No payments recorded yet. Go to Payments to register one.
            </div>
          ) : (
            <div className="divide-y divide-zinc-800">
              {payments.map((payment) => (
                <div key={payment.id} className="py-4 flex justify-between items-center group first:pt-0 last:pb-0">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-white group-hover:text-emerald-400 transition">
                      {payment.tenant.name}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <span>Room {payment.tenant.room.roomNumber}</span>
                      <span>•</span>
                      <span className="uppercase">{payment.paymentMethod}</span>
                      {payment.remarks && (
                        <>
                          <span>•</span>
                          <span className="italic truncate max-w-[200px]">"{payment.remarks}"</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-white">+Rs. {payment.amount.toFixed(2)}</p>
                    <p className="text-xs text-zinc-500">
                      {new Date(payment.paymentDate).toLocaleDateString(undefined, { 
                        month: 'short', 
                        day: 'numeric',
                        year: 'numeric' 
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Collection Efficiency Chart (Custom SVG bar chart) */}
        <div className="glass-card rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Collection Status</h2>
            <p className="text-xs text-zinc-400 mt-0.5">Ratio of current outstanding dues vs monthly collections.</p>
          </div>

          <div className="my-8 flex justify-center items-center">
            {/* Custom SVG gauge/donut chart */}
            {summary && (summary.monthlyCollection + summary.totalOutstandingDues) > 0 ? (
              <div className="relative">
                <svg className="w-36 h-36">
                  {/* Background Circle */}
                  <circle
                    className="text-zinc-800"
                    strokeWidth="10"
                    stroke="currentColor"
                    fill="transparent"
                    r="58"
                    cx="72"
                    cy="72"
                  />
                  {/* Progress Circle (Collections) */}
                  <circle
                    className="text-emerald-500"
                    strokeWidth="10"
                    strokeDasharray={2 * Math.PI * 58}
                    strokeDashoffset={
                      (2 * Math.PI * 58) * 
                      (1 - summary.monthlyCollection / (summary.monthlyCollection + summary.totalOutstandingDues))
                    }
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                    r="58"
                    cx="72"
                    cy="72"
                    transform="rotate(-90 72 72)"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-black text-white">
                    {Math.round(
                      (summary.monthlyCollection / (summary.monthlyCollection + summary.totalOutstandingDues)) * 100
                    )}%
                  </span>
                  <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Collected</span>
                </div>
              </div>
            ) : (
              <div className="text-zinc-500 text-sm text-center">No financial data.</div>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded bg-emerald-500"></div>
                <span className="text-zinc-400">Collections</span>
              </div>
              <span className="font-semibold text-white">Rs. {summary?.monthlyCollection.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded bg-rose-500"></div>
                <span className="text-zinc-400">Dues</span>
              </div>
              <span className="font-semibold text-white">Rs. {summary?.totalOutstandingDues.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
