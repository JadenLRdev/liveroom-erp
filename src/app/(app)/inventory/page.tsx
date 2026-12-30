import type { Metadata } from "next";
import View from "@/components/inventory/overview-view";

export const metadata: Metadata = { title: "Inventory & Assets" };

export default function Page() {
  return <View />;
}
