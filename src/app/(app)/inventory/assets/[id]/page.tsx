import type { Metadata } from "next";
import View from "@/components/inventory/equipment-details";
import { notFound } from "next/navigation";
import { assets } from "@/lib/mock/inventory";

export const generateStaticParams = () => assets.map(({ id }) => ({ id }));
export const metadata: Metadata = { title: "Asset Detail" };

export default async function AssetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!id.startsWith("local-") && !assets.some(a => a.id === id)) notFound();
  return <View id={id} />;
}
