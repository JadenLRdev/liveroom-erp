import Link from "next/link";
import { assets } from "../../../src/lib/mock/inventory";
import { AssetRegister } from "../../../src/components/inventory/asset-register";

export const metadata = { title: "Asset register | LiveroomOne" };

export default function AssetsPage() {
  return (
    <>
      <nav className="bg-slate-100 px-4 pt-6 font-sans sm:px-10">
        <Link href="/inventory" className="mx-auto block max-w-6xl text-sm font-semibold text-blue-800 hover:underline">
          ← Inventory overview
        </Link>
      </nav>
      <AssetRegister assets={assets} />
    </>
  );
}
