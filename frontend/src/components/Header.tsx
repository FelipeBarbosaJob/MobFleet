
import { SidebarTrigger } from "@/components/ui/sidebar";

export function Header() {
  return (
    <header className="h-16 flex items-center justify-between px-6 bg-white border-b border-gray-200">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="p-2 hover:bg-gray-100 rounded-md" />
        <h1 className="text-xl font-semibold text-gray-800">Dashboard</h1>
      </div>
    </header>
  );
}
