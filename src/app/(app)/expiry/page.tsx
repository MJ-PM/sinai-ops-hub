import { getExpiryItems } from "@/lib/data";
import { ExpiryTracker } from "@/components/expiry-tracker";

export const dynamic = "force-dynamic";

export default async function ExpiryPage() {
  const items = await getExpiryItems();
  return (
    <div className="space-y-4">
      <p className="max-w-2xl text-sm text-slate-brand">
        The single renewal register a VA would otherwise maintain by hand across
        spreadsheets - filter by area and window, then export.
      </p>
      <ExpiryTracker items={items} />
    </div>
  );
}