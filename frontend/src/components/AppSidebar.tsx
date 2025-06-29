import { Home ,Users, Car, Route, LogOut, BarChart3, Fuel } from "lucide-react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { authService } from "@/services/authService";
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
  { title: "Início", url: "/home", icon: Home },
  { title: "Pessoas", url: "/home/pessoas", icon: Users },
  { title: "Veículos", url: "/home/veiculos", icon: Car },
  { title: "Deslocamentos", url: "/home/deslocamentos", icon: Route },
  { title: "Abastecimentos", url: "/home/abastecimentos", icon: Fuel },
  { title: "Relatórios", url: "/home/relatorios", icon: BarChart3 },
];

export function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();

  const getNavClass = (url: string) => {
    const isActive = location.pathname === url;
    return isActive 
      ? "bg-blue-100 text-blue-700 font-medium" 
      : "hover:bg-gray-100 text-gray-700";
  };

  const handleLogout = () => {
    authService.clearToken();
    toast({
      title: "Logout realizado",
      description: "Você foi desconectado do sistema",
    });
    navigate('/login');
  };

  return (
    <Sidebar className="w-64 border-r border-gray-200 bg-white">
      <SidebarContent>
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">MobFleet</h2>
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

        <div className="mt-auto p-4 border-t border-gray-200">
          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sair
          </Button>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
export default AppSidebar;