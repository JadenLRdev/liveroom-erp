import "./inventory.css";

export default function InventoryLayout({ children }: { children: React.ReactNode }) {
  return <div className="inventory-workspace">{children}</div>;
}
