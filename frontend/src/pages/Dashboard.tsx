import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Car, Route, Activity, UserCheck, Clock } from "lucide-react";
import { apiService } from "@/services/apiService";
import { User, Veiculo, Deslocamento } from "@/types";
import { DashboardFilters, FilterOptions } from "@/components/DashboardFilters";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalPessoas: 0,
    totalVeiculos: 0,
    totalDeslocamentos: 0,
    deslocamentosAtivos: 0,
    pessoasAtivas: 0,
    kmTotal: 0
  });
  const [loading, setLoading] = useState(true);
  const [pessoas, setPessoas] = useState<User[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [deslocamentos, setDeslocamentos] = useState<Deslocamento[]>([]);
  const [filters, setFilters] = useState<FilterOptions>({
    dateRange: "all",
    status: "all",
    searchTerm: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Carregar dados paralelos
      const [pessoasData, veiculosData, deslocamentosData] = await Promise.all([
        apiService.getPessoas().catch(() => []),
        apiService.getVeiculos().catch(() => []),
        apiService.getDeslocamentos().catch(() => [])
      ]);

      setPessoas(pessoasData);
      setVeiculos(veiculosData);
      setDeslocamentos(deslocamentosData);

    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter data based on current filters
  const filteredDeslocamentos = useMemo(() => {
    let filtered = [...deslocamentos];

    // Filter by date range
    if (filters.dateRange !== "all") {
      const now = new Date();
      const startOfDay = new Date(now.setHours(0, 0, 0, 0));
      const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const startOfYear = new Date(now.getFullYear(), 0, 1);

      let filterDate: Date;
      switch (filters.dateRange) {
        case "today":
          filterDate = startOfDay;
          break;
        case "week":
          filterDate = startOfWeek;
          break;
        case "month":
          filterDate = startOfMonth;
          break;
        case "year":
          filterDate = startOfYear;
          break;
        default:
          filterDate = new Date(0);
      }

      filtered = filtered.filter(d => new Date(d.dataHoraInicial) >= filterDate);
    }

    // Filter by status
    if (filters.status !== "all") {
      filtered = filtered.filter(d => {
        if (filters.status === "active") return !d.dataHoraFinal;
        if (filters.status === "finished") return !!d.dataHoraFinal;
        return true;
      });
    }

    // Filter by search term
    if (filters.searchTerm) {
      const term = filters.searchTerm.toLowerCase();
      filtered = filtered.filter(d =>
        d.nomePessoa?.toLowerCase().includes(term) ||
        d.placaVeiculo?.toLowerCase().includes(term) ||
        d.modeloVeiculo?.toLowerCase().includes(term)
      );
    }

    return filtered;
  }, [deslocamentos, filters]);

  // Calculate stats based on filtered data
  const filteredStats = useMemo(() => {
    const pessoasAtivas = pessoas.filter((p: User) => p.ativo).length;
    const deslocamentosAtivos = filteredDeslocamentos.filter((d: Deslocamento) => !d.dataHoraFinal).length;
    const kmTotal = filteredDeslocamentos
      .filter((d: Deslocamento) => d.deslocamentoKM)
      .reduce((acc: number, d: Deslocamento) => acc + (d.deslocamentoKM || 0), 0);

    return {
      totalPessoas: pessoas.length,
      totalVeiculos: veiculos.length,
      totalDeslocamentos: filteredDeslocamentos.length,
      deslocamentosAtivos,
      pessoasAtivas,
      kmTotal
    };
  }, [pessoas, veiculos, filteredDeslocamentos]);

  const StatCard = ({ 
    title, 
    value, 
    description, 
    icon: Icon, 
    iconColor 
  }: { 
    title: string; 
    value: string | number; 
    description: string; 
    icon: any; 
    iconColor: string; 
  }) => (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${iconColor}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {loading ? (
            <div className="animate-pulse bg-gray-200 h-8 w-16 rounded"></div>
          ) : (
            value
          )}
        </div>
        <p className="text-xs text-gray-500">{description}</p>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Visão geral do sistema MobFleet</p>
      </div>

      <DashboardFilters onFilterChange={setFilters} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Total de Pessoas"
          value={filteredStats.totalPessoas}
          description="pessoas cadastradas"
          icon={Users}
          iconColor="text-blue-600"
        />

        <StatCard
          title="Total de Veículos"
          value={filteredStats.totalVeiculos}
          description="veículos cadastrados"
          icon={Car}
          iconColor="text-green-600"
        />

        <StatCard
          title="Deslocamentos"
          value={filteredStats.totalDeslocamentos}
          description={filters.dateRange === "all" ? "total realizados" : "no período selecionado"}
          icon={Route}
          iconColor="text-purple-600"
        />

        <StatCard
          title="Deslocamentos Ativos"
          value={filteredStats.deslocamentosAtivos}
          description="em andamento agora"
          icon={Activity}
          iconColor="text-orange-600"
        />

        <StatCard
          title="Pessoas Ativas"
          value={filteredStats.pessoasAtivas}
          description="pessoas ativas no sistema"
          icon={UserCheck}
          iconColor="text-emerald-600"
        />

        <StatCard
          title="Quilometragem"
          value={`${filteredStats.kmTotal.toLocaleString()} km`}
          description={filters.dateRange === "all" ? "distância total" : "no período selecionado"}
          icon={Clock}
          iconColor="text-indigo-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Resumo do Sistema</CardTitle>
            <CardDescription>Informações gerais sobre o MobFleet</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Taxa de Utilização</span>
              <span className="text-sm text-gray-600">
                {filteredStats.totalVeiculos > 0 
                  ? `${Math.round((filteredStats.deslocamentosAtivos / filteredStats.totalVeiculos) * 100)}%`
                  : '0%'
                }
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Média KM por Deslocamento</span>
              <span className="text-sm text-gray-600">
                {filteredStats.totalDeslocamentos > 0 
                  ? `${Math.round(filteredStats.kmTotal / filteredStats.totalDeslocamentos)} km`
                  : '0 km'
                }
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Status do Sistema</span>
              <span className="text-sm text-green-600 font-medium">Operacional</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Atividades Recentes</CardTitle>
            <CardDescription>Últimas movimentações do sistema</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm">Sistema operando normalmente</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-sm">{filteredStats.deslocamentosAtivos} deslocamentos ativos</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span className="text-sm">{filteredStats.totalDeslocamentos} deslocamentos {filters.dateRange === "all" ? "registrados" : "no período"}</span>
              </div>
              {filters.searchTerm && (
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm">Filtro ativo: "{filters.searchTerm}"</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;