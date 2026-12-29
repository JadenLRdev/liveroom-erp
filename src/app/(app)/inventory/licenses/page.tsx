import type { Metadata } from "next";
import View from "@/components/inventory/licenses-view";

export const metadata: Metadata = { title: "Software Licenses" };

export default function Page() {
  return <View />;
}
