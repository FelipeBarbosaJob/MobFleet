import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Car, Route, Activity, UserCheck, Clock, Fuel, DollarSign, Zap, BarChart3 } from "lucide-react";
import { apiService } from "@/services/apiService";
import { User, Veiculo, Deslocamento, Abastecimento } from "@/types";
import { DashboardFilters, FilterOptions } from "@/components/DashboardFilters";
import { DraggableDashboard } from "@/components/DraggableDashboard";

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [pessoas, setPessoas] = useState<User[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [deslocamentos, setDeslocamentos] = useState<Deslocamento[]>([]);
  const [abastecimentos, setAbastecimentos] = useState<Abastecimento[]>([]);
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
      
      const [pessoasData, veiculosData, deslocamentosData, abastecimentosData] = await Promise.all([
        apiService.getPessoas().catch(() => []),
        apiService.getVeiculos().catch(() => []),
        apiService.getDeslocamentos().catch(() => []),
        apiService.getAbastecimentos().catch(() => [])
      ]);

      setPessoas(pessoasData);
      setVeiculos(veiculosData);
      setDeslocamentos(deslocamentosData);
      setAbastecimentos(abastecimentosData);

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

  // Filter abastecimentos based on date range
  const filteredAbastecimentos = useMemo(() => {
    let filtered = [...abastecimentos];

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

      filtered = filtered.filter(a => new Date(a.dataAbastecimento) >= filterDate);
    }

    return filtered;
  }, [abastecimentos, filters]);

  // Calculate stats based on filtered data
  const filteredStats = useMemo(() => {
    const pessoasAtivas = pessoas.filter(p => p.ativo).length;
    const deslocamentosAtivos = filteredDeslocamentos.filter(d => !d.dataHoraFinal).length;
    const kmTotal = filteredDeslocamentos
      .filter(d => d.deslocamentoKM)
      .reduce((acc, d) => acc + (d.deslocamentoKM || 0), 0);

    const gastoTotal = filteredAbastecimentos
      .reduce((acc, a) => acc + (a.valorAbastecido || 0), 0);
    
    const consumoTotal = filteredAbastecimentos
      .reduce((acc, a) => acc + (a.quantidade || 0), 0);

    const combustivelAbastecimentos = filteredAbastecimentos.filter(a => {
      const tipo = a.tipoCombustivel?.toLowerCase() || '';
      return ['gasolina', 'diesel', 'etanol', 'gnv'].includes(tipo);
    });
    
    const eletricoAbastecimentos = filteredAbastecimentos.filter(a => {
      const tipo = a.tipoCombustivel?.toLowerCase() || '';  
      return tipo === 'energia' || tipo === 'eletrico' || tipo === 'elétrico';
    });

    const combustivelLitros = combustivelAbastecimentos.reduce((acc, a) => acc + (Number(a.quantidade) || 0), 0);
    const eletricoKwh = eletricoAbastecimentos.reduce((acc, a) => acc + (Number(a.quantidade) || 0), 0);
    const gastoCombustivel = combustivelAbastecimentos.reduce((acc, a) => acc + (Number(a.valorAbastecido) || 0), 0);
    const gastoEletrico = eletricoAbastecimentos.reduce((acc, a) => acc + (Number(a.valorAbastecido) || 0), 0);

    return {
      totalPessoas: pessoas.length,
      totalVeiculos: veiculos.length,
      totalDeslocamentos: filteredDeslocamentos.length,
      deslocamentosAtivos,
      pessoasAtivas,
      kmTotal,
      totalAbastecimentos: filteredAbastecimentos.length,
      gastoTotal,
      consumoTotal,
      combustivelLitros: Number(combustivelLitros) || 0,
      eletricoKwh: Number(eletricoKwh) || 0,
      gastoCombustivel: Number(gastoCombustivel) || 0,
      gastoEletrico: Number(gastoEletrico) || 0
    };
  }, [pessoas, veiculos, filteredDeslocamentos, filteredAbastecimentos]);

  // Dados para gráficos
  const consumoData = [
    {
      name: 'Combustível',
      quantidade: Number(filteredStats.combustivelLitros.toFixed(1)) || 0,
      valor: Number(filteredStats.gastoCombustivel.toFixed(2)) || 0,
      unidade: 'L'
    },
    {
      name: 'Elétrico',
      quantidade: Number(filteredStats.eletricoKwh.toFixed(1)) || 0,
      valor: Number(filteredStats.gastoEletrico.toFixed(2)) || 0,
      unidade: 'kWh'
    }
  ];

  const pieData = [
    { name: 'Combustível', value: Number(filteredStats.gastoCombustivel.toFixed(2)) || 0, color: '#ff6b6b' },
    { name: 'Elétrico', value: Number(filteredStats.gastoEletrico.toFixed(2)) || 0, color: '#4ecdc4' }
  ].filter(item => item.value > 0);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0);
  };

  const safeToFixed = (value: number, decimals: number = 1) => {
    return (Number(value) || 0).toFixed(decimals);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Visão geral interativa do sistema MobFleet</p>
      </div>

      <DashboardFilters onFilterChange={setFilters} />

      <DraggableDashboard
        stats={filteredStats}
        consumoData={consumoData}
        pieData={pieData}
        formatCurrency={formatCurrency}
        safeToFixed={safeToFixed}
        filters={filters}
      />
    </div>
  );
};

export default Dashboard;
