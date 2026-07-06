"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Tenant, Room } from "@/types";
import { Plus, Users, Mail, Phone, Calendar, ArrowRightLeft, UserCheck, UserMinus, AlertCircle, X } from "lucide-react";

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "LEFT">("ACTIVE");

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [rentStartDate, setRentStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedRoomId, setSelectedRoomId] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadData() {
    try {
      setLoading(true);
      const [tenantsData, roomsData] = await Promise.all([
        api.getTenants(),
        api.getRooms()
      ]);
      setTenants(tenantsData);
      setRooms(roomsData);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError("Failed to load tenant details. Please check connection.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name || !rentStartDate || !selectedRoomId) {
      setFormError("Tenant name, start date, and room allocation are required.");
      return;
    }

    try {
      setSubmitting(true);
      await api.createTenant({
        name,
        email: email || undefined,
        phone: phone || undefined,
        rentStartDate,
        roomId: parseInt(selectedRoomId)
      });

      // Reset Form
      setName("");
      setEmail("");
      setPhone("");
      setRentStartDate(new Date().toISOString().split('T')[0]);
      setSelectedRoomId("");
      setShowModal(false);

      // Reload
      loadData();
    } catch (err: any) {
      setFormError(err.message || "Failed to register tenant.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkAsLeft = async (id: number) => {
    if (!confirm("Are you sure you want to mark this tenant as 'Left'? This will mark their room as vacant starting today.")) {
      return;
    }

    try {
      await api.markTenantAsLeft(id);
      loadData();
    } catch (err: any) {
      alert("Error: " + err.message);
    }
  };

  // Filter tenants based on status selection
  const filteredTenants = tenants.filter(tenant => {
    if (statusFilter === "ALL") return true;
    return tenant.status === statusFilter;
  });

  // Vacant rooms list for registration form
  const vacantRooms = rooms.filter(room => room.status === "VACANT");

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Tenants</h1>
          <p className="text-zinc-400 text-sm mt-1">Manage active leases, archive past tenants, and allocate vacant rooms.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition shadow-lg shadow-emerald-600/20 flex items-center gap-2 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Assign New Tenant
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-zinc-800 gap-6">
        {(["ACTIVE", "LEFT", "ALL"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setStatusFilter(tab)}
            className={`pb-4 text-sm font-semibold border-b-2 transition-all duration-200 cursor-pointer ${
              statusFilter === tab
                ? "border-emerald-500 text-emerald-400"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {tab === "ALL" ? "All Tenants" : tab === "ACTIVE" ? "Active" : "Archived (Left)"}
          </button>
        ))}
      </div>

      {/* Tenants Table */}
      {filteredTenants.length === 0 ? (
        <div className="text-center py-20 bg-zinc-900/20 rounded-2xl border border-dashed border-zinc-800 glass-card">
          <Users className="h-12 w-12 text-zinc-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white">No tenants found</h3>
          <p className="text-sm text-zinc-500 mt-1 max-w-sm mx-auto">
            {statusFilter === "ACTIVE" 
              ? "There are currently no active tenants occupying rooms." 
              : statusFilter === "LEFT" 
              ? "No historical records for tenants who have left." 
              : "No tenant registry entries exist yet."}
          </p>
          {statusFilter === "ACTIVE" && (
            <button 
              onClick={() => setShowModal(true)}
              className="mt-6 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition cursor-pointer"
            >
              Assign First Tenant
            </button>
          )}
        </div>
      ) : (
        <div className="glass-card rounded-2xl border border-zinc-800/80 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900/30 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  <th className="px-6 py-4">Tenant Details</th>
                  <th className="px-6 py-4">Lease Location</th>
                  <th className="px-6 py-4">Lease Duration</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {filteredTenants.map(tenant => {
                  const isActive = tenant.status === "ACTIVE";

                  return (
                    <tr key={tenant.id} className="hover:bg-zinc-800/10 transition duration-150">
                      {/* Name & Contact */}
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <p className="text-sm font-bold text-white">{tenant.name}</p>
                          <div className="flex flex-col gap-1 text-xs text-zinc-400">
                            {tenant.email && (
                              <span className="flex items-center gap-1.5">
                                <Mail className="h-3.5 w-3.5 text-zinc-500" />
                                {tenant.email}
                              </span>
                            )}
                            {tenant.phone && (
                              <span className="flex items-center gap-1.5">
                                <Phone className="h-3.5 w-3.5 text-zinc-500" />
                                {tenant.phone}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Room & Floor */}
                      <td className="px-6 py-4 vertical-top">
                        <div className="space-y-1">
                          <span className="text-sm font-semibold text-white">Room {tenant.room.roomNumber}</span>
                          <p className="text-xs text-zinc-500">Floor {tenant.room.floorNumber}</p>
                        </div>
                      </td>

                      {/* Date details */}
                      <td className="px-6 py-4">
                        <div className="space-y-1 text-xs text-zinc-400">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                            <span>Started: {tenant.rentStartDate}</span>
                          </span>
                          {!isActive && tenant.rentEndDate && (
                            <span className="flex items-center gap-1.5 text-zinc-500">
                              <ArrowRightLeft className="h-3.5 w-3.5" />
                              <span>Ended: {tenant.rentEndDate}</span>
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          isActive 
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                            : "bg-zinc-800 text-zinc-400 border border-zinc-700"
                        }`}>
                          {tenant.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        {isActive ? (
                          <button
                            onClick={() => handleMarkAsLeft(tenant.id)}
                            className="rounded-lg border border-rose-500/20 bg-rose-500/5 px-3 py-1.5 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition flex items-center gap-1.5 ml-auto cursor-pointer"
                          >
                            <UserMinus className="h-3.5 w-3.5" />
                            Mark Left
                          </button>
                        ) : (
                          <span className="text-xs text-zinc-500 italic">No actions available</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Tenant Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl glass-panel animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-850">
              <h2 className="text-lg font-bold text-white">Assign New Tenant</h2>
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

            {/* Modal Body / Form */}
            <form onSubmit={handleCreateTenant} className="p-6 space-y-4">
              {formError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg p-3 text-xs flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Full Name</label>
                <input 
                  type="text"
                  placeholder="e.g. John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                  required
                />
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Email Address (Optional)</label>
                <input 
                  type="email"
                  placeholder="e.g. john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              {/* Phone */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Phone Number (Optional)</label>
                <input 
                  type="tel"
                  placeholder="e.g. +1 555-0199"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              {/* Rent Start Date */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Lease Start Date</label>
                <input 
                  type="date"
                  value={rentStartDate}
                  onChange={(e) => setRentStartDate(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                  required
                />
              </div>

              {/* Room Allocation */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Allocate Room</label>
                {vacantRooms.length === 0 ? (
                  <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-lg">
                    There are no vacant rooms available. Please add a room first or mark another tenant as Left.
                  </div>
                ) : (
                  <select 
                    value={selectedRoomId}
                    onChange={(e) => setSelectedRoomId(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                    required
                  >
                    <option value="">-- Select a Vacant Room --</option>
                    {vacantRooms.map(room => (
                      <option key={room.id} value={room.id}>
                        Floor {room.floorNumber} - Room {room.roomNumber} (Rs. {room.baseRent}/mo)
                      </option>
                    ))}
                  </select>
                )}
              </div>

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
                  disabled={submitting || vacantRooms.length === 0}
                  className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {submitting ? "Assigning..." : "Assign Tenant"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
