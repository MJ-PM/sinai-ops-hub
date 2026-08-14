import { getBundle } from "@/lib/data";
import { ClientsTable } from "@/components/clients-table";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const bundle = getBundle();
  return (
    <div className="space-y-4">
      <p className="max-w-2xl text-sm text-slate-brand">
        Every client, their service type, clinical complexity and the review
        dates that keep each care plan and risk assessment current.
      </p>
      <ClientsTable clients={bundle.clients} />
    </div>
  );
}