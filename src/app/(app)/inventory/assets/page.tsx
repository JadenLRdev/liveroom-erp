import type { Metadata } from "next";
import { AssetRegister } from "@/components/inventory/asset-register";
import { PageHeader } from "@/components/ui/misc";
import { assets } from "@/lib/mock/inventory";

export const metadata: Metadata = { title: "Asset register" };

export default function AssetsPage() {
  return (
    <>
      <PageHeader
        breadcrumb="Inventory / Asset register"
        backHref="/inventory"
        title="Asset register"
        subtitle="Sample data · Select a status to filter the register."
      />
      <AssetRegister assets={assets} />
    </>
  );
}
