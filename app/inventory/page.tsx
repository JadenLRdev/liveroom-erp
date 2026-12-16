import { assets } from "../../src/lib/mock/inventory";
import { AssetRegister } from "../../src/components/inventory/asset-register";

export const metadata = { title: "Inventory | LiveroomOne" };

export default function InventoryPage() {
  return <AssetRegister assets={assets} />;
}
