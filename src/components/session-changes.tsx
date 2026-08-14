"use client";

import { Sparkles } from "lucide-react";
import { useDemoOverrides } from "@/lib/demo-store";

export function SessionChanges() {
  const { addedStaff, addedClients, renewed } = useDemoOverrides();
  const staff = addedStaff.length;
  const clients = addedClients.length;
  const renewals = Object.keys(renewed).length;

  if (staff === 0 && clients === 0 && renewals === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-brand/25 bg-brand-light px-4 py-3 text-sm text-brand-700">
      <Sparkles className="h-4 w-4" />
      <span className="font-semibold">This session:</span>
      {staff > 0 && <span>{staff} staff added</span>}
      {staff > 0 && clients > 0 && <span>·</span>}
      {clients > 0 && <span>{clients} client added</span>}
      {(staff > 0 || clients > 0) && renewals > 0 && <span>·</span>}
      {renewals > 0 && <span>{renewals} renewals recorded</span>}
      <span className="text-xs text-brand-700/70">- saved in this browser</span>
    </div>
  );
}