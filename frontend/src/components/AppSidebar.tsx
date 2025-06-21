
import { Users, Car, Route} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const menuItems = [
  { title: "Pessoas", url: "/home/pessoas", icon: Users },
  { title: "Veículos", url: "/home/veiculos", icon: Car },
  { title: "Deslocamentos", url: "/home/deslocamentos", icon: Route },
];

export function AppSidebar() {
  const location = useLocation();

  const getNavClass = (url: string) => {
    const isActive = location.pathname === url;
    return isActive 
      ? "bg-blue-100 text-blue-700 font-medium" 
      : "hover:bg-gray-100 text-gray-700";
  };

  return (
    <Sidebar className="w-64 border-r border-gray-200 bg-white">
      <SidebarContent>
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Sistema de Gestão</h2>
        </div>
        
        <SidebarGroup>
          <SidebarGroupLabel className="text-gray-500 text-sm font-medium px-4 py-2">
            Menu Principal
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      className={`flex items-center gap-3 px-4 py-2 rounded-md transition-colors ${getNavClass(item.url)}`}
                    >
                      <item.icon className="h-5 w-5" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
