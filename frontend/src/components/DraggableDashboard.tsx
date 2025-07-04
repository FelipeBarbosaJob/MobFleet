
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Users, Car, Route, Activity, UserCheck, MapPin, Fuel, DollarSign, Trophy, Target, TrendingUp, BarChart3 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Responsive, WidthProvider } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";

const ResponsiveGridLayout = WidthProvider(Responsive);

interface DashboardWidget {
  id: string;
  title: string;
  type: 'stat' | 'chart' | 'ranking' | 'financial' | 'comparison';
  visible: boolean;
  data?: any;
  icon?: any;
  iconColor?: string;
  chartType?: 'bar' | 'pie' | 'line' | 'area';
}

interface DraggableDashboardProps {
  stats: any;
  consumoData: any[];
  pieData: any[];
  formatCurrency: (value: number) => string;
  safeToFixed: (value: number, decimals?: number) => string;
  filters: any;
}

export function DraggableDashboard({ 
  stats, 
  consumoData, 
  pieData, 
  formatCurrency, 
  safeToFixed, 
  filters 
}: DraggableDashboardProps) {
  const [editMode, setEditMode] = useState(false);
  const [layouts, setLayouts] = useState<any>({});
  
  const [widgets, setWidgets] = useState<DashboardWidget[]>([
    {
      id: 'total-pessoas',
      title: 'Total de Pessoas',
      type: 'stat',
      visible: true,
      data: { value: stats.totalPessoas, description: 'pessoas cadastradas', icon: Users, iconColor: 'text-blue-600' }
    },
    {
      id: 'total-veiculos',
      title: 'Total de Veículos',
      type: 'stat',
      visible: true,
      data: { value: stats.totalVeiculos, description: 'veículos cadastrados', icon: Car, iconColor: 'text-green-600' }
    },
    {
      id: 'deslocamentos',
      title: 'Deslocamentos',
      type: 'stat',
      visible: true,
      data: { 
        value: stats.totalDeslocamentos, 
        description: filters.dateRange === "all" ? "total realizados" : "no período selecionado", 
        icon: Route, 
        iconColor: 'text-purple-600' 
      }
    },
    {
      id: 'deslocamentos-ativos',
      title: 'Deslocamentos Ativos',
      type: 'stat',
      visible: true,
      data: { value: stats.deslocamentosAtivos, description: 'em andamento agora', icon: Activity, iconColor: 'text-orange-600' }
    },
    {
      id: 'pessoas-ativas',
      title: 'Pessoas Ativas',
      type: 'stat',
      visible: true,
      data: { value: stats.pessoasAtivas, description: 'pessoas ativas no sistema', icon: UserCheck, iconColor: 'text-emerald-600' }
    },
    {
      id: 'quilometragem',
      title: 'Quilometragem Total',
      type: 'stat',
      visible: true,
      data: { 
        value: `${stats.kmTotal.toLocaleString()} km`, 
        description: filters.dateRange === "all" ? "distância total" : "no período selecionado", 
        icon: MapPin, 
        iconColor: 'text-indigo-600' 
      }
    },
    {
      id: 'resumo-financeiro',
      title: 'Resumo Financeiro',
      type: 'financial',
      visible: true,
      data: { 
        gastoTotal: stats.gastoTotal,
        gastoCombustivel: stats.gastoCombustivel,
        gastoEletrico: stats.gastoEletrico,
        icon: DollarSign,
        iconColor: 'text-yellow-600'
      }
    },
    {
      id: 'meta-mensal',
      title: 'Meta Mensal',
      type: 'stat',
      visible: true,
      data: { 
        value: '75%', 
        description: 'da meta de deslocamentos',
        icon: Target, 
        iconColor: 'text-purple-600',
        progress: 75
      }
    },
    {
      id: 'consumo-chart',
      title: 'Consumo por Tipo',
      type: 'chart',
      visible: true,
      chartType: 'bar',
      data: { chartData: consumoData }
    },
    {
      id: 'distribuicao-gastos',
      title: 'Distribuição de Gastos',
      type: 'chart',
      visible: pieData.length > 0,
      chartType: 'pie',
      data: { chartData: pieData }
    },
    {
      id: 'ranking-veiculos',
      title: 'Ranking de Veículos',
      type: 'ranking',
      visible: true,
      data: { 
        items: [
          { nome: 'ABC-1234', valor: '2,450 km', posicao: 1 },
          { nome: 'XYZ-5678', valor: '1,890 km', posicao: 2 },
          { nome: 'DEF-9012', valor: '1,234 km', posicao: 3 },
        ]
      }
    },
    {
      id: 'eficiencia-combustivel',
      title: 'Eficiência de Combustível',
      type: 'comparison',
      visible: true,
      data: {
        valor: '12.5 km/l',
        comparacao: '+5% vs mês anterior',
        tendencia: 'up',
        icon: Fuel
      }
    }
  ]);

  // Layout padrão mais organizado e bonito
  const defaultLayouts = {
    lg: [
      // Primeira linha - Stats principais
      { i: 'total-pessoas', x: 0, y: 0, w: 2, h: 2, minW: 2, minH: 2 },
      { i: 'total-veiculos', x: 2, y: 0, w: 2, h: 2, minW: 2, minH: 2 },
      { i: 'deslocamentos', x: 4, y: 0, w: 2, h: 2, minW: 2, minH: 2 },
      { i: 'deslocamentos-ativos', x: 6, y: 0, w: 2, h: 2, minW: 2, minH: 2 },
      { i: 'pessoas-ativas', x: 8, y: 0, w: 2, h: 2, minW: 2, minH: 2 },
      { i: 'quilometragem', x: 10, y: 0, w: 2, h: 2, minW: 2, minH: 2 },
      
      // Segunda linha - Resumo financeiro e meta
      { i: 'resumo-financeiro', x: 0, y: 2, w: 6, h: 3, minW: 4, minH: 3 },
      { i: 'meta-mensal', x: 6, y: 2, w: 3, h: 3, minW: 2, minH: 2 },
      { i: 'eficiencia-combustivel', x: 9, y: 2, w: 3, h: 3, minW: 2, minH: 2 },
      
      // Terceira linha - Ranking
      { i: 'ranking-veiculos', x: 0, y: 5, w: 12, h: 3, minW: 6, minH: 3 },
      
      // Quarta linha - Gráficos
      { i: 'consumo-chart', x: 0, y: 8, w: 6, h: 4, minW: 4, minH: 4 },
      { i: 'distribuicao-gastos', x: 6, y: 8, w: 6, h: 4, minW: 4, minH: 4 },
    ],
    md: [
      { i: 'total-pessoas', x: 0, y: 0, w: 2, h: 2 },
      { i: 'total-veiculos', x: 2, y: 0, w: 2, h: 2 },
      { i: 'deslocamentos', x: 4, y: 0, w: 2, h: 2 },
      { i: 'deslocamentos-ativos', x: 6, y: 0, w: 2, h: 2 },
      { i: 'pessoas-ativas', x: 8, y: 0, w: 2, h: 2 },
      { i: 'quilometragem', x: 0, y: 2, w: 2, h: 2 },
      { i: 'resumo-financeiro', x: 0, y: 4, w: 5, h: 3 },
      { i: 'meta-mensal', x: 5, y: 4, w: 2, h: 2 },
      { i: 'eficiencia-combustivel', x: 7, y: 4, w: 3, h: 2 },
      { i: 'ranking-veiculos', x: 0, y: 7, w: 10, h: 3 },
      { i: 'consumo-chart', x: 0, y: 10, w: 5, h: 4 },
      { i: 'distribuicao-gastos', x: 5, y: 10, w: 5, h: 4 },
    ],
    sm: [
      { i: 'total-pessoas', x: 0, y: 0, w: 3, h: 2 },
      { i: 'total-veiculos', x: 3, y: 0, w: 3, h: 2 },
      { i: 'deslocamentos', x: 0, y: 2, w: 3, h: 2 },
      { i: 'deslocamentos-ativos', x: 3, y: 2, w: 3, h: 2 },
      { i: 'pessoas-ativas', x: 0, y: 4, w: 3, h: 2 },
      { i: 'quilometragem', x: 3, y: 4, w: 3, h: 2 },
      { i: 'resumo-financeiro', x: 0, y: 6, w: 6, h: 3 },
      { i: 'meta-mensal', x: 0, y: 9, w: 3, h: 2 },
      { i: 'eficiencia-combustivel', x: 3, y: 9, w: 3, h: 2 },
      { i: 'ranking-veiculos', x: 0, y: 11, w: 6, h: 3 },
      { i: 'consumo-chart', x: 0, y: 14, w: 6, h: 4 },
      { i: 'distribuicao-gastos', x: 0, y: 18, w: 6, h: 4 },
    ]
  };

  // Carregar layouts salvos do localStorage
  useEffect(() => {
    const savedLayouts = localStorage.getItem('mobfleet-dashboard-layouts');
    const savedWidgets = localStorage.getItem('mobfleet-dashboard-widgets');
    
    if (savedLayouts) {
      try {
        setLayouts(JSON.parse(savedLayouts));
      } catch (error) {
        console.error('Erro ao carregar layouts salvos:', error);
        setLayouts(defaultLayouts);
      }
    } else {
      setLayouts(defaultLayouts);
    }

    if (savedWidgets) {
      try {
        const parsedWidgets = JSON.parse(savedWidgets);
        // Merge saved preferences with current data
        setWidgets(prev => prev.map(widget => {
          const saved = parsedWidgets.find((w: any) => w.id === widget.id);
          return saved ? { ...widget, visible: saved.visible } : widget;
        }));
      } catch (error) {
        console.error('Erro ao carregar widgets salvos:', error);
      }
    }
  }, []);

  const handleLayoutChange = (layout: any, layouts: any) => {
    setLayouts(layouts);
    // Salvar no localStorage
    localStorage.setItem('mobfleet-dashboard-layouts', JSON.stringify(layouts));
  };

  const toggleWidget = (id: string) => {
    setWidgets(prev => {
      const updated = prev.map(widget => 
        widget.id === id ? { ...widget, visible: !widget.visible } : widget
      );
      // Salvar no localStorage
      localStorage.setItem('mobfleet-dashboard-widgets', JSON.stringify(updated));
      return updated;
    });
  };

  const resetLayout = () => {
    setLayouts(defaultLayouts);
    localStorage.setItem('mobfleet-dashboard-layouts', JSON.stringify(defaultLayouts));
    
    // Reset widget visibility
    setWidgets(prev => prev.map(widget => ({ ...widget, visible: true })));
    localStorage.removeItem('mobfleet-dashboard-widgets');
  };

  const renderStatWidget = (widget: DashboardWidget) => {
    const { data } = widget;
    const Icon = data.icon;
    
    return (
      <Card className="h-full shadow-sm hover:shadow-md transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-700">{widget.title}</CardTitle>
          <Icon className={`h-5 w-5 ${data.iconColor}`} />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-900">{data.value}</div>
          <p className="text-xs text-gray-500 mt-1">{data.description}</p>
          {data.progress !== undefined && (
            <div className="mt-3">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${data.progress}%` }}
                ></div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderFinancialWidget = (widget: DashboardWidget) => {
    const { data } = widget;
    const Icon = data.icon;
    
    return (
      <Card className="h-full shadow-sm hover:shadow-md transition-shadow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-gray-800">
            <Icon className={`h-5 w-5 ${data.iconColor}`} />
            {widget.title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-medium text-gray-600">Gasto Total</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(data.gastoTotal)}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-red-50 p-3 rounded-lg">
              <p className="text-sm font-medium text-red-700">Combustível</p>
              <p className="text-lg font-semibold text-red-800">{formatCurrency(data.gastoCombustivel)}</p>
            </div>
            <div className="bg-green-50 p-3 rounded-lg">
              <p className="text-sm font-medium text-green-700">Elétrico</p>
              <p className="text-lg font-semibold text-green-800">{formatCurrency(data.gastoEletrico)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderRankingWidget = (widget: DashboardWidget) => {
    const { data } = widget;
    
    return (
      <Card className="h-full shadow-sm hover:shadow-md transition-shadow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-gray-800">
            <Trophy className="h-5 w-5 text-yellow-600" />
            {widget.title}
          </CardTitle>
          <CardDescription>Veículos mais utilizados no período</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.items.map((item: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Badge 
                    variant={index === 0 ? "default" : "outline"}
                    className={index === 0 ? "bg-yellow-500" : ""}
                  >
                    {item.posicao}º
                  </Badge>
                  <span className="font-medium text-gray-800">{item.nome}</span>
                </div>
                <span className="text-sm font-semibold text-gray-600">{item.valor}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderComparisonWidget = (widget: DashboardWidget) => {
    const { data } = widget;
    const Icon = data.icon;
    
    return (
      <Card className="h-full shadow-sm hover:shadow-md transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-700">{widget.title}</CardTitle>
          <Icon className="h-5 w-5 text-blue-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-900">{data.valor}</div>
          <div className="flex items-center gap-2 mt-2">
            <TrendingUp className={`h-4 w-4 ${data.tendencia === 'up' ? 'text-green-600' : 'text-red-600'}`} />
            <p className="text-xs text-gray-500">{data.comparacao}</p>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderChartWidget = (widget: DashboardWidget) => {
    const { data, chartType } = widget;
    
    return (
      <Card className="h-full shadow-sm hover:shadow-md transition-shadow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-gray-800">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            {widget.title}
          </CardTitle>
          <CardDescription>
            {chartType === 'bar' ? 'Comparativo entre tipos de abastecimento' : 'Distribuição dos gastos por tipo'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            {chartType === 'bar' ? (
              <BarChart data={data.chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="quantidade" fill="#3b82f6" name="Quantidade" />
                <Bar dataKey="valor" fill="#10b981" name="Valor (R$)" />
              </BarChart>
            ) : (
              <PieChart>
                <Pie
                  data={data.chartData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {data.chartData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={['#ef4444', '#10b981'][index % 2]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            )}
          </ResponsiveContainer>
        </CardContent>
      </Card>
    );
  };

  const renderWidget = (widget: DashboardWidget) => {
    if (!widget.visible) return null;

    switch (widget.type) {
      case 'stat':
        return renderStatWidget(widget);
      case 'financial':
        return renderFinancialWidget(widget);
      case 'ranking':
        return renderRankingWidget(widget);
      case 'comparison':
        return renderComparisonWidget(widget);
      case 'chart':
        return renderChartWidget(widget);
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Dashboard Interativo</h2>
          <p className="text-gray-600">Arraste e redimensione os widgets - as configurações são salvas automaticamente</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center space-x-2">
            <Switch
              id="edit-mode"
              checked={editMode}
              onCheckedChange={setEditMode}
            />
            <Label htmlFor="edit-mode" className="text-sm font-medium">Modo de Edição</Label>
          </div>
          {editMode && (
            <Button onClick={resetLayout} variant="outline" size="sm">
              Resetar Layout
            </Button>
          )}
          <Badge variant={editMode ? "default" : "secondary"} className="px-3 py-1">
            {editMode ? "🛠️ Editando" : "👁️ Visualizando"}
          </Badge>
        </div>
      </div>

      <div className="bg-white rounded-lg border p-4">
        <ResponsiveGridLayout
          className="layout"
          layouts={layouts}
          onLayoutChange={handleLayoutChange}
          breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
          cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
          isDraggable={editMode}
          isResizable={editMode}
          margin={[16, 16]}
          containerPadding={[16, 16]}
          rowHeight={60}
        >
          {widgets.map(widget => (
            <div key={widget.id} className={editMode ? "cursor-move" : ""}>
              {renderWidget(widget)}
            </div>
          ))}
        </ResponsiveGridLayout>
      </div>

      {editMode && (
        <Card className="p-4 bg-gray-50">
          <h3 className="font-semibold mb-4 text-gray-800">Configurações dos Widgets</h3>
          <p className="text-sm text-gray-600 mb-4">
            Marque ou desmarque os widgets que deseja exibir no dashboard
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {widgets.map(widget => (
              <div key={widget.id} className="flex items-center justify-between p-3 bg-white border rounded-lg">
                <span className="text-sm font-medium text-gray-700">{widget.title}</span>
                <Switch
                  checked={widget.visible}
                  onCheckedChange={() => toggleWidget(widget.id)}
                />
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
