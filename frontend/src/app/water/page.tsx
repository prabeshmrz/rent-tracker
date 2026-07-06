"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Tenant, WaterPurchase, WaterDistribution } from "@/types";
import { 
  Plus, 
  Droplet, 
  Truck, 
  History, 
  AlertCircle, 
  Calendar,
  X,
  Trash2,
  TrendingUp,
  Award
} from "lucide-react";

export default function WaterTrackerPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [purchases, setPurchases] = useState<WaterPurchase[]>([]);
  const [distributions, setDistributions] = useState<WaterDistribution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Tab State
  const [activeTab, setActiveTab] = useState<"distributions" | "purchases">("distributions");

  // Purchase Modal State
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [purchaseCost, setPurchaseCost] = useState("");
  const [purchaseQuantity, setPurchaseQuantity] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split("T")[0]);
  const [purchaseVendor, setPurchaseVendor] = useState("");
  const [purchaseRemarks, setPurchaseRemarks] = useState("");

  // Distribution Modal State
  const [showDistributionModal, setShowDistributionModal] = useState(false);
  const [distTenantId, setDistTenantId] = useState("");
  const [distDate, setDistDate] = useState(new Date().toISOString().split("T")[0]);
  const [vesselType, setVesselType] = useState("JAR_20L");
  const [customVesselName, setCustomVesselName] = useState("");
  const [distPrice, setDistPrice] = useState("50");
  const [distQuantity, setDistQuantity] = useState("1");
  const [distRemarks, setDistRemarks] = useState("");

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Standard vessel types and their default prices
  const VESSEL_OPTIONS = [
    { value: "JAR_20L", label: "Jar (20L)", defaultPrice: "50" },
    { value: "DRUM_100L", label: "Drum (100L)", defaultPrice: "200" },
    { value: "TANK_500L", label: "Tank (500L)", defaultPrice: "800" },
    { value: "CUSTOM", label: "Custom Vessel Size", defaultPrice: "0" }
  ];

  async function loadData() {
    try {
      setLoading(true);
      const [tenantsData, purchasesData, distributionsData] = await Promise.all([
        api.getTenants(),
        api.getWaterPurchases(),
        api.getWaterDistributions()
      ]);
      setTenants(tenantsData.filter(t => t.status === "ACTIVE"));
      setPurchases(purchasesData);
      setDistributions(distributionsData);
    } catch (err: any) {
      console.error(err);
      setError("Failed to load water tracker databases.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // Update price when vessel type changes
  const handleVesselTypeChange = (val: string) => {
    setVesselType(val);
    const selected = VESSEL_OPTIONS.find(opt => opt.value === val);
    if (selected && val !== "CUSTOM") {
      setDistPrice(selected.defaultPrice);
    }
  };

  const handleRecordPurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const costNum = parseFloat(purchaseCost);
    const qtyNum = parseFloat(purchaseQuantity);

    if (isNaN(costNum) || costNum <= 0) {
      setFormError("Cost must be a positive number.");
      return;
    }
    if (isNaN(qtyNum) || qtyNum <= 0) {
      setFormError("Quantity must be a positive number.");
      return;
    }

    try {
      setSubmitting(true);
      await api.createWaterPurchase({
        purchaseDate,
        cost: costNum,
        quantity: qtyNum,
        vendorName: purchaseVendor || undefined,
        remarks: purchaseRemarks || undefined
      });

      // Clear Form
      setPurchaseCost("");
      setPurchaseQuantity("");
      setPurchaseVendor("");
      setPurchaseRemarks("");
      setShowPurchaseModal(false);
      
      // Refresh Data
      loadData();
    } catch (err: any) {
      setFormError(err.message || "Failed to record purchase.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecordDistribution = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!distTenantId) {
      setFormError("Tenant selection is required.");
      return;
    }

    const priceNum = parseFloat(distPrice);
    const qtyNum = parseInt(distQuantity);

    if (isNaN(priceNum) || priceNum < 0) {
      setFormError("Price must be greater than or equal to 0.");
      return;
    }
    if (isNaN(qtyNum) || qtyNum <= 0) {
      setFormError("Quantity must be a positive integer.");
      return;
    }

    let vesselLabel = "";
    if (vesselType === "CUSTOM") {
      if (!customVesselName.trim()) {
        setFormError("Please enter a custom vessel size name.");
        return;
      }
      vesselLabel = customVesselName.trim();
    } else {
      vesselLabel = VESSEL_OPTIONS.find(opt => opt.value === vesselType)?.label || vesselType;
    }

    try {
      setSubmitting(true);
      await api.createWaterDistribution({
        tenant: { id: parseInt(distTenantId) },
        distributionDate: distDate,
        vesselSize: vesselLabel,
        price: priceNum,
        quantity: qtyNum,
        remarks: distRemarks || undefined
      });

      // Clear Form
      setDistTenantId("");
      setVesselType("JAR_20L");
      setDistPrice("50");
      setDistQuantity("1");
      setDistRemarks("");
      setCustomVesselName("");
      setShowDistributionModal(false);

      // Refresh Data
      loadData();
    } catch (err: any) {
      setFormError(err.message || "Failed to record water distribution.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDistribution = async (id: number) => {
    if (!confirm("Are you sure you want to delete this water distribution record? The tenant's monthly bill will be updated automatically.")) {
      return;
    }
    try {
      await api.deleteWaterDistribution(id);
      loadData();
    } catch (err: any) {
      alert("Failed to delete record: " + err.message);
    }
  };

  const handleDeletePurchase = async (id: number) => {
    if (!confirm("Are you sure you want to delete this water purchase record?")) {
      return;
    }
    try {
      await api.deleteWaterPurchase(id);
      loadData();
    } catch (err: any) {
      alert("Failed to delete record: " + err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-zinc-400 text-sm">Loading water database...</p>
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
            onClick={loadData}
            className="mt-6 rounded-lg bg-zinc-800 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-700 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Quick summaries
  const totalWaterPurchasedCost = purchases.reduce((sum, p) => sum + p.cost, 0);
  const totalWaterDistributedIncome = distributions.reduce((sum, d) => sum + d.totalCost, 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            <Droplet className="h-8 w-8 text-emerald-500 animate-pulse" /> Water Tracker
          </h1>
          <p className="text-zinc-400 text-sm mt-1">Track bulk reservoir purchases and record vessel sales to tenants.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowPurchaseModal(true)}
            className="rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 px-4 py-2.5 text-sm font-semibold text-white transition flex items-center gap-2 cursor-pointer"
          >
            <Truck className="h-4 w-4 text-emerald-500" />
            Buy from Truck
          </button>
          <button 
            onClick={() => setShowDistributionModal(true)}
            className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition shadow-lg shadow-emerald-600/20 flex items-center gap-2 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Distribute Water
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card rounded-2xl p-6">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider block">Total Spent on Water Trucks</span>
              <span className="text-3xl font-extrabold text-white mt-2 block">Rs. {totalWaterPurchasedCost.toFixed(2)}</span>
            </div>
            <div className="bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20">
              <Truck className="h-5 w-5 text-emerald-400" />
            </div>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider block">Total Billed to Tenants</span>
              <span className="text-3xl font-extrabold text-emerald-400 mt-2 block">Rs. {totalWaterDistributedIncome.toFixed(2)}</span>
            </div>
            <div className="bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20">
              <Droplet className="h-5 w-5 text-emerald-400" />
            </div>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider block">Outstanding Vessels Sold</span>
              <span className="text-3xl font-extrabold text-white mt-2 block">
                {distributions.length} <span className="text-sm font-normal text-zinc-500">records</span>
              </span>
            </div>
            <div className="bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20">
              <History className="h-5 w-5 text-emerald-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Tab Selector */}
      <div className="border-b border-zinc-800 flex gap-6">
        <button
          onClick={() => setActiveTab("distributions")}
          className={`pb-4 text-sm font-semibold border-b-2 transition-all duration-200 cursor-pointer ${
            activeTab === "distributions"
              ? "border-emerald-500 text-emerald-400"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          Tenant Distributions
        </button>
        <button
          onClick={() => setActiveTab("purchases")}
          className={`pb-4 text-sm font-semibold border-b-2 transition-all duration-200 cursor-pointer ${
            activeTab === "purchases"
              ? "border-emerald-500 text-emerald-400"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          Truck Water Purchases
        </button>
      </div>

      {/* Tables Content */}
      <div className="glass-card rounded-2xl p-6">
        {activeTab === "distributions" ? (
          <>
            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <History className="h-5 w-5 text-emerald-500" /> Water Distributions Ledger
            </h2>
            {distributions.length === 0 ? (
              <div className="text-center py-12 text-zinc-500 text-sm">
                No water distributions recorded yet. Click "Distribute Water" to start.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800/60 pb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      <th className="py-2.5 pr-4">Date</th>
                      <th className="py-2.5 px-4">Tenant</th>
                      <th className="py-2.5 px-4">Vessel Size</th>
                      <th className="py-2.5 px-4 text-right">Price</th>
                      <th className="py-2.5 px-4 text-right">Qty</th>
                      <th className="py-2.5 px-4 text-right">Total Cost</th>
                      <th className="py-2.5 px-4">Remarks</th>
                      <th className="py-2.5 pl-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/40">
                    {distributions.map((dist) => (
                      <tr key={dist.id} className="text-sm font-medium hover:bg-zinc-850/5 transition">
                        <td className="py-3 pr-4 text-zinc-400">
                          {new Date(dist.distributionDate).toLocaleDateString(undefined, { 
                            month: 'short', 
                            day: 'numeric',
                            year: 'numeric' 
                          })}
                        </td>
                        <td className="py-3 px-4 text-white font-bold">{dist.tenant.name}</td>
                        <td className="py-3 px-4 text-zinc-300">
                          <span className="bg-zinc-800 px-2 py-0.5 rounded text-xs">{dist.vesselSize}</span>
                        </td>
                        <td className="py-3 px-4 text-right text-zinc-400">Rs. {dist.price.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right text-zinc-300">{dist.quantity}</td>
                        <td className="py-3 px-4 text-right text-emerald-400 font-bold">Rs. {dist.totalCost.toFixed(2)}</td>
                        <td className="py-3 px-4 text-xs text-zinc-500 italic max-w-xs truncate" title={dist.remarks || ""}>
                          {dist.remarks || "-"}
                        </td>
                        <td className="py-3 pl-4 text-right">
                          <button 
                            onClick={() => handleDeleteDistribution(dist.id)}
                            className="text-zinc-500 hover:text-red-400 transition p-1 hover:bg-zinc-800 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          <>
            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Truck className="h-5 w-5 text-emerald-500" /> Truck Water Purchases
            </h2>
            {purchases.length === 0 ? (
              <div className="text-center py-12 text-zinc-500 text-sm">
                No truck water purchases recorded yet. Click "Buy from Truck" to log bulk water buys.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800/60 pb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      <th className="py-2.5 pr-4">Date</th>
                      <th className="py-2.5 px-4">Vendor</th>
                      <th className="py-2.5 px-4 text-right">Quantity (Liters/Trucks)</th>
                      <th className="py-2.5 px-4 text-right">Total Cost</th>
                      <th className="py-2.5 px-4">Remarks</th>
                      <th className="py-2.5 pl-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/40">
                    {purchases.map((pur) => (
                      <tr key={pur.id} className="text-sm font-medium hover:bg-zinc-850/5 transition">
                        <td className="py-3 pr-4 text-zinc-400">
                          {new Date(pur.purchaseDate).toLocaleDateString(undefined, { 
                            month: 'short', 
                            day: 'numeric',
                            year: 'numeric' 
                          })}
                        </td>
                        <td className="py-3 px-4 text-white font-bold">{pur.vendorName || "Water Truck Vendor"}</td>
                        <td className="py-3 px-4 text-right text-zinc-300 font-mono">{pur.quantity.toLocaleString()}</td>
                        <td className="py-3 px-4 text-right text-rose-400 font-bold">Rs. {pur.cost.toFixed(2)}</td>
                        <td className="py-3 px-4 text-xs text-zinc-500 italic max-w-xs truncate" title={pur.remarks || ""}>
                          {pur.remarks || "-"}
                        </td>
                        <td className="py-3 pl-4 text-right">
                          <button 
                            onClick={() => handleDeletePurchase(pur.id)}
                            className="text-zinc-500 hover:text-red-400 transition p-1 hover:bg-zinc-800 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {/* Record Bulk Purchase Modal */}
      {showPurchaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl glass-panel my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-850">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Truck className="h-5 w-5 text-emerald-500" /> Log Water Truck Purchase
              </h2>
              <button 
                onClick={() => {
                  setShowPurchaseModal(false);
                  setFormError(null);
                }}
                className="text-zinc-400 hover:text-white rounded-lg p-1 hover:bg-zinc-800/50 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleRecordPurchase} className="p-6 space-y-4">
              {formError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg p-3 text-xs flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Purchase Date</label>
                <input
                  type="date"
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Total Cost (Rs.)</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={purchaseCost}
                    onChange={(e) => setPurchaseCost(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                    min="1"
                    step="0.01"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Quantity (Liters)</label>
                  <input
                    type="number"
                    placeholder="e.g. 5000"
                    value={purchaseQuantity}
                    onChange={(e) => setPurchaseQuantity(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                    min="1"
                    step="0.1"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Vendor / Supplier</label>
                <input
                  type="text"
                  placeholder="e.g. ABC Water Suppliers"
                  value={purchaseVendor}
                  onChange={(e) => setPurchaseVendor(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Remarks</label>
                <input
                  type="text"
                  placeholder="e.g. Fill main reservoir tank"
                  value={purchaseRemarks}
                  onChange={(e) => setPurchaseRemarks(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              <div className="flex gap-4 pt-4 border-t border-zinc-850">
                <button
                  type="button"
                  onClick={() => {
                    setShowPurchaseModal(false);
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
                  {submitting ? "Saving..." : "Log Purchase"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Vessel Distribution Modal */}
      {showDistributionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl glass-panel my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-850">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Droplet className="h-5 w-5 text-emerald-500" /> Distribute Water to Tenant
              </h2>
              <button 
                onClick={() => {
                  setShowDistributionModal(false);
                  setFormError(null);
                }}
                className="text-zinc-400 hover:text-white rounded-lg p-1 hover:bg-zinc-800/50 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleRecordDistribution} className="p-6 space-y-4">
              {formError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg p-3 text-xs flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Select Active Tenant</label>
                <select
                  value={distTenantId}
                  onChange={(e) => setDistTenantId(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                  required
                >
                  <option value="">-- Choose Tenant --</option>
                  {tenants.map(t => (
                    <option key={t.id} value={t.id}>{t.name} (Room {t.room.roomNumber})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Distribution Date</label>
                  <input
                    type="date"
                    value={distDate}
                    onChange={(e) => setDistDate(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Vessel Size / Type</label>
                  <select
                    value={vesselType}
                    onChange={(e) => handleVesselTypeChange(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                  >
                    {VESSEL_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {vesselType === "CUSTOM" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Custom Vessel Name/Size</label>
                  <input
                    type="text"
                    placeholder="e.g. Tanker (1000L) or Canister (50L)"
                    value={customVesselName}
                    onChange={(e) => setCustomVesselName(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                    required
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Price per Vessel (Rs.)</label>
                  <input
                    type="number"
                    placeholder="e.g. 50"
                    value={distPrice}
                    onChange={(e) => setDistPrice(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Quantity Distributed</label>
                  <input
                    type="number"
                    value={distQuantity}
                    onChange={(e) => setDistQuantity(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                    min="1"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Remarks</label>
                <input
                  type="text"
                  placeholder="e.g. Handed to tenant directly"
                  value={distRemarks}
                  onChange={(e) => setDistRemarks(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              <div className="flex gap-4 pt-4 border-t border-zinc-850">
                <button
                  type="button"
                  onClick={() => {
                    setShowDistributionModal(false);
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
                  {submitting ? "Saving..." : "Record Distribution"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
