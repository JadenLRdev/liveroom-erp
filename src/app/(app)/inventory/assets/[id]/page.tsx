import { notFound } from "next/navigation";
import { AssetDetails } from "@/components/inventory/asset-details";
import { assets } from "@/lib/mock/inventory";

export const metadata = { title: "Asset details" };
export const generateStaticParams = () => assets.map(({ id }) => ({ id }));

export default async function AssetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!id.startsWith("local-") && !assets.some(a => a.id === id)) notFound();
  return <AssetDetails id={id} />;
}
