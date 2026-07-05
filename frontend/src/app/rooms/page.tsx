"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Room, Tenant } from "@/types";
import { Plus, Home, DollarSign, Layers, CheckCircle2, User, AlertCircle, X } from "lucide-react";

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [floorNumber, setFloorNumber] = useState("");
  const [roomNumber, setRoomNumber] = useState("");
  const [baseRent, setBaseRent] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadData() {
    try {
      setLoading(true);
      const [roomsData, tenantsData] = await Promise.all([
        api.getRooms(),
        api.getTenants("ACTIVE")
      ]);
      setRooms(roomsData);
      setTenants(tenantsData);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError("Failed to load rooms. Please make sure the backend is active.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const handleAddRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    
    if (!floorNumber || !roomNumber || !baseRent) {
      setFormError("All fields are required.");
      return;
    }

    const floor = parseInt(floorNumber);
    const rent = parseFloat(baseRent);

    if (isNaN(floor) || floor < 0) {
      setFormError("Floor number must be a valid positive integer.");
      return;
    }

    if (isNaN(rent) || rent < 0) {
      setFormError("Base rent must be a valid positive number.");
      return;
    }

    try {
      setSubmitting(true);
      await api.createRoom({
        floorNumber: floor,
        roomNumber,
        baseRent: rent
      });
      
      // Reset form
      setFloorNumber("");
      setRoomNumber("");
      setBaseRent("");
      setShowModal(false);
      
      // Reload room list
      loadData();
    } catch (err: any) {
      setFormError(err.message || "Failed to create room.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-zinc-400 text-sm">Loading rooms and occupancy details...</p>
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

  // Group rooms by Floor
  const roomsByFloor: { [key: number]: Room[] } = {};
  rooms.forEach(room => {
    if (!roomsByFloor[room.floorNumber]) {
      roomsByFloor[room.floorNumber] = [];
    }
    roomsByFloor[room.floorNumber].push(room);
  });

  // Sort floors in ascending order
  const sortedFloors = Object.keys(roomsByFloor)
    .map(Number)
    .sort((a, b) => a - b);

  // Map roomId to tenantName
  const roomTenants: { [key: number]: string } = {};
  tenants.forEach(tenant => {
    roomTenants[tenant.room.id] = tenant.name;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Rooms & Floors</h1>
          <p className="text-zinc-400 text-sm mt-1">Configure your property layout and track room occupancies.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition shadow-lg shadow-emerald-600/20 flex items-center gap-2 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add New Room
        </button>
      </div>

      {rooms.length === 0 ? (
        <div className="text-center py-20 bg-zinc-900/20 rounded-2xl border border-dashed border-zinc-800 glass-card">
          <Home className="h-12 w-12 text-zinc-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white">No rooms added yet</h3>
          <p className="text-sm text-zinc-500 mt-1 max-w-sm mx-auto">Get started by creating rooms on your property. Group them by floor number.</p>
          <button 
            onClick={() => setShowModal(true)}
            className="mt-6 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition cursor-pointer"
          >
            Add First Room
          </button>
        </div>
      ) : (
        <div className="space-y-12">
          {sortedFloors.map(floor => (
            <div key={floor} className="space-y-4">
              {/* Floor Label */}
              <div className="flex items-center gap-2 pb-2 border-b border-zinc-800">
                <Layers className="h-5 w-5 text-emerald-500" />
                <h2 className="text-xl font-bold text-white">
                  {floor === 0 ? "Ground Floor" : `Floor ${floor}`}
                </h2>
                <span className="text-xs font-semibold bg-zinc-900 text-zinc-400 px-2 py-0.5 rounded border border-zinc-850">
                  {roomsByFloor[floor].length} {roomsByFloor[floor].length === 1 ? "room" : "rooms"}
                </span>
              </div>

              {/* Rooms Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {roomsByFloor[floor].map(room => {
                  const occupied = room.status === "OCCUPIED";
                  const tenantName = roomTenants[room.id];

                  return (
                    <div 
                      key={room.id}
                      className={`glass-card rounded-2xl p-5 border relative overflow-hidden group flex flex-col justify-between h-40 ${
                        occupied 
                          ? "border-rose-500/25 bg-rose-500/[0.01]" 
                          : "border-emerald-500/25 bg-emerald-500/[0.01]"
                      }`}
                    >
                      <div>
                        {/* Room Number & Status */}
                        <div className="flex justify-between items-start">
                          <span className="text-xl font-extrabold text-white">Room {room.roomNumber}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                            occupied 
                              ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" 
                              : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          }`}>
                            {room.status}
                          </span>
                        </div>

                        {/* Base Rent */}
                        <div className="flex items-center gap-1 mt-2 text-zinc-400 text-sm">
                          <DollarSign className="h-4 w-4 text-zinc-500" />
                          <span className="font-medium text-white">${room.baseRent.toFixed(2)}</span>
                          <span className="text-xs text-zinc-500">/ month</span>
                        </div>
                      </div>

                      {/* Tenant Information */}
                      <div className="mt-4 pt-3 border-t border-zinc-800/50 flex items-center justify-between">
                        {occupied ? (
                          <div className="flex items-center gap-2 text-xs text-zinc-300 min-w-0">
                            <User className="h-3.5 w-3.5 text-rose-400 flex-shrink-0" />
                            <span className="truncate font-semibold">{tenantName || "Active Tenant"}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-xs text-zinc-500">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                            <span>Available to lease</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Room Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl glass-panel animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-850">
              <h2 className="text-lg font-bold text-white">Add New Room</h2>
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
            <form onSubmit={handleAddRoom} className="p-6 space-y-4">
              {formError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg p-3 text-xs flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Floor Number */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Floor Number</label>
                <input 
                  type="number"
                  placeholder="e.g. 1"
                  value={floorNumber}
                  onChange={(e) => setFloorNumber(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                  min="0"
                />
              </div>

              {/* Room Number */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Room Number</label>
                <input 
                  type="text"
                  placeholder="e.g. 101"
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              {/* Base Rent */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Base Rent ($ / month)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 text-sm">$</span>
                  <input 
                    type="number"
                    placeholder="e.g. 1200"
                    value={baseRent}
                    onChange={(e) => setBaseRent(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-8 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                    min="0"
                    step="0.01"
                  />
                </div>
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
                  disabled={submitting}
                  className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {submitting ? "Adding..." : "Add Room"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
