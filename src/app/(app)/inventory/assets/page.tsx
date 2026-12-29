import type { Metadata } from "next";
import View from "@/components/inventory/equipment-view";

export const metadata: Metadata = { title: "Asset Register" };

export default function Page() {
  return <View />;
}
