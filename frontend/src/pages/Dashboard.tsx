
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Car, Route, Activity, UserCheck, Clock } from "lucide-react";
import { apiService } from "@/services/apiService";
import { User, Veiculo, Deslocamento } from "@/types";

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

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      
      // Carregar dados paralelos
      const [pessoas, veiculos, deslocamentos] = await Promise.all([
        apiService.getPessoas().catch(() => []),
        apiService.getVeiculos().catch(() => []),
        apiService.getDeslocamentos().catch(() => [])
      ]);

      const pessoasAtivas = pessoas.filter((p: User) => p.ativo).length;
      const deslocamentosAtivos = deslocamentos.filter((d: Deslocamento) => !d.dataHoraFinal).length;
      const kmTotal = deslocamentos
        .filter((d: Deslocamento) => d.deslocamentoKM)
        .reduce((acc: number, d: Deslocamento) => acc + (d.deslocamentoKM || 0), 0);

      setStats({
        totalPessoas: pessoas.length,
        totalVeiculos: veiculos.length,
        totalDeslocamentos: deslocamentos.length,
        deslocamentosAtivos,
        pessoasAtivas,
        kmTotal
      });
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    } finally {
      setLoading(false);
    }
  };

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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Total de Pessoas"
          value={stats.totalPessoas}
          description="pessoas cadastradas"
          icon={Users}
          iconColor="text-blue-600"
        />

        <StatCard
          title="Total de Veículos"
          value={stats.totalVeiculos}
          description="veículos cadastrados"
          icon={Car}
          iconColor="text-green-600"
        />

        <StatCard
          title="Total de Deslocamentos"
          value={stats.totalDeslocamentos}
          description="deslocamentos realizados"
          icon={Route}
          iconColor="text-purple-600"
        />

        <StatCard
          title="Deslocamentos Ativos"
          value={stats.deslocamentosAtivos}
          description="em andamento agora"
          icon={Activity}
          iconColor="text-orange-600"
        />

        <StatCard
          title="Pessoas Ativas"
          value={stats.pessoasAtivas}
          description="pessoas ativas no sistema"
          icon={UserCheck}
          iconColor="text-emerald-600"
        />

        <StatCard
          title="Quilometragem Total"
          value={`${stats.kmTotal.toLocaleString()} km`}
          description="distância total percorrida"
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
                {stats.totalVeiculos > 0 
                  ? `${Math.round((stats.deslocamentosAtivos / stats.totalVeiculos) * 100)}%`
                  : '0%'
                }
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Média KM por Deslocamento</span>
              <span className="text-sm text-gray-600">
                {stats.totalDeslocamentos > 0 
                  ? `${Math.round(stats.kmTotal / stats.totalDeslocamentos)} km`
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
                <span className="text-sm">{stats.deslocamentosAtivos} deslocamentos ativos</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span className="text-sm">{stats.totalDeslocamentos} deslocamentos registrados</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;