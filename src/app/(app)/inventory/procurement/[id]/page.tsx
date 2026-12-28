import { notFound } from "next/navigation";
import { RequestDetails } from "@/components/inventory/request-details";
import { procurementRequests } from "@/lib/mock/inventory";

export const metadata = { title: "Purchase request" };
export const generateStaticParams = () => procurementRequests.map(({ id }) => ({ id }));

export default async function RequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!id.startsWith("local-") && !procurementRequests.some(r => r.id === id)) notFound();
  return <RequestDetails id={id} />;
}
