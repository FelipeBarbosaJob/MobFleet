
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Car, Route, Activity, UserCheck, Clock, Fuel, DollarSign, Zap, BarChart3, Settings, Eye, EyeOff, Move, Maximize, Minimize } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface DashboardWidget {
  id: string;
  title: string;
  type: 'stat' | 'chart' | 'info';
  visible: boolean;
  size: 'small' | 'medium' | 'large';
  position: number;
  data?: any;
  icon?: any;
  iconColor?: string;
}

interface EditableDashboardProps {
  stats: any;
  consumoData: any[];
  pieData: any[];
  formatCurrency: (value: number) => string;
  safeToFixed: (value: number, decimals?: number) => string;
  filters: any;
}

export function EditableDashboard({ 
  stats, 
  consumoData, 
  pieData, 
  formatCurrency, 
  safeToFixed, 
  filters 
}: EditableDashboardProps) {
  const [editMode, setEditMode] = useState(false);
  const [widgets, setWidgets] = useState<DashboardWidget[]>([
    {
      id: 'total-pessoas',
      title: 'Total de Pessoas',
      type: 'stat',
      visible: true,
      size: 'small',
      position: 1,
      data: { value: stats.totalPessoas, description: 'pessoas cadastradas', icon: Users, iconColor: 'text-blue-600' }
    },
    {
      id: 'total-veiculos',
      title: 'Total de Veículos',
      type: 'stat',
      visible: true,
      size: 'small',
      position: 2,
      data: { value: stats.totalVeiculos, description: 'veículos cadastrados', icon: Car, iconColor: 'text-green-600' }
    },
    {
      id: 'deslocamentos',
      title: 'Deslocamentos',
      type: 'stat',
      visible: true,
      size: 'small',
      position: 3,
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
      size: 'small',
      position: 4,
      data: { value: stats.deslocamentosAtivos, description: 'em andamento agora', icon: Activity, iconColor: 'text-orange-600' }
    },
    {
      id: 'pessoas-ativas',
      title: 'Pessoas Ativas',
      type: 'stat',
      visible: true,
      size: 'small',
      position: 5,
      data: { value: stats.pessoasAtivas, description: 'pessoas ativas no sistema', icon: UserCheck, iconColor: 'text-emerald-600' }
    },
    {
      id: 'quilometragem',
      title: 'Quilometragem',
      type: 'stat',
      visible: true,
      size: 'small',
      position: 6,
      data: { 
        value: `${stats.kmTotal.toLocaleString()} km`, 
        description: filters.dateRange === "all" ? "distância total" : "no período selecionado", 
        icon: Clock, 
        iconColor: 'text-indigo-600' 
      }
    },
    {
      id: 'abastecimentos',
      title: 'Abastecimentos',
      type: 'stat',
      visible: true,
      size: 'small',
      position: 7,
      data: { 
        value: stats.totalAbastecimentos, 
        description: filters.dateRange === "all" ? "total realizados" : "no período selecionado", 
        icon: Fuel, 
        iconColor: 'text-red-600' 
      }
    },
    {
      id: 'gasto-combustivel',
      title: 'Gasto com Combustível',
      type: 'stat',
      visible: true,
      size: 'small',
      position: 8,
      data: { value: formatCurrency(stats.gastoTotal), description: 'gasto total', icon: DollarSign, iconColor: 'text-yellow-600' }
    },
    {
      id: 'consumo-chart',
      title: 'Consumo por Tipo',
      type: 'chart',
      visible: true,
      size: 'large',
      position: 9,
      data: { chartData: consumoData, chartType: 'bar' }
    },
    {
      id: 'distribuicao-gastos',
      title: 'Distribuição de Gastos',
      type: 'chart',
      visible: pieData.length > 0,
      size: 'large',
      position: 10,
      data: { chartData: pieData, chartType: 'pie' }
    }
  ]);

  const updateWidget = (id: string, updates: Partial<DashboardWidget>) => {
    setWidgets(prev => prev.map(widget => 
      widget.id === id ? { ...widget, ...updates } : widget
    ));
  };

  const moveWidget = (id: string, direction: 'up' | 'down') => {
    const widget = widgets.find(w => w.id === id);
    if (!widget) return;

    const newPosition = direction === 'up' ? widget.position - 1 : widget.position + 1;
    if (newPosition < 1 || newPosition > widgets.length) return;

    setWidgets(prev => prev.map(w => {
      if (w.id === id) return { ...w, position: newPosition };
      if (w.position === newPosition) return { ...w, position: widget.position };
      return w;
    }));
  };

  const renderStatCard = (widget: DashboardWidget) => {
    const { data } = widget;
    const Icon = data.icon;
    
    return (
      <Card className={`hover:shadow-lg transition-shadow relative ${
        widget.size === 'large' ? 'col-span-2' : 
        widget.size === 'medium' ? 'col-span-1' : ''
      }`}>
        {editMode && (
          <div className="absolute top-2 right-2 flex gap-1 z-10">
            <Button size="sm" variant="ghost" onClick={() => moveWidget(widget.id, 'up')}>
              ↑
            </Button>
            <Button size="sm" variant="ghost" onClick={() => moveWidget(widget.id, 'down')}>
              ↓
            </Button>
            <Button 
              size="sm" 
              variant="ghost" 
              onClick={() => updateWidget(widget.id, { visible: !widget.visible })}
            >
              {widget.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
            </Button>
          </div>
        )}
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{widget.title}</CardTitle>
          <Icon className={`h-4 w-4 ${data.iconColor}`} />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{data.value}</div>
          <p className="text-xs text-gray-500">{data.description}</p>
          {editMode && (
            <div className="mt-2 flex gap-2">
              <Select 
                value={widget.size} 
                onValueChange={(size: 'small' | 'medium' | 'large') => 
                  updateWidget(widget.id, { size })
                }
              >
                <SelectTrigger className="h-6 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Pequeno</SelectItem>
                  <SelectItem value="medium">Médio</SelectItem>
                  <SelectItem value="large">Grande</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderChartCard = (widget: DashboardWidget) => {
    const { data } = widget;
    
    return (
      <Card className={`relative ${
        widget.size === 'large' ? 'col-span-2' : 
        widget.size === 'medium' ? 'col-span-1' : ''
      }`}>
        {editMode && (
          <div className="absolute top-2 right-2 flex gap-1 z-10">
            <Button size="sm" variant="ghost" onClick={() => moveWidget(widget.id, 'up')}>
              ↑
            </Button>
            <Button size="sm" variant="ghost" onClick={() => moveWidget(widget.id, 'down')}>
              ↓
            </Button>
            <Button 
              size="sm" 
              variant="ghost" 
              onClick={() => updateWidget(widget.id, { visible: !widget.visible })}
            >
              {widget.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
            </Button>
          </div>
        )}
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            {widget.title}
          </CardTitle>
          <CardDescription>
            {data.chartType === 'bar' ? 'Comparativo entre combustível e energia elétrica' : 'Proporção entre combustível e energia elétrica'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            {data.chartType === 'bar' ? (
              <BarChart data={data.chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value: any, name: string, props: any) => [
                  `${Number(value).toFixed(2)} ${props.payload.unidade}`,
                  name === 'quantidade' ? 'Quantidade' : 'Valor (R$)'
                ]} />
                <Legend />
                <Bar dataKey="quantidade" fill="#8884d8" name="Quantidade" />
                <Bar dataKey="valor" fill="#82ca9d" name="Valor (R$)" />
              </BarChart>
            ) : (
              <PieChart>
                <Pie
                  data={data.chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {data.chartData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={['#ff6b6b', '#4ecdc4'][index % 2]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => [`R$ ${Number(value).toFixed(2)}`, 'Valor']} />
              </PieChart>
            )}
          </ResponsiveContainer>
          {editMode && (
            <div className="mt-2">
              <Select 
                value={widget.size} 
                onValueChange={(size: 'small' | 'medium' | 'large') => 
                  updateWidget(widget.id, { size })
                }
              >
                <SelectTrigger className="h-6 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Pequeno</SelectItem>
                  <SelectItem value="medium">Médio</SelectItem>
                  <SelectItem value="large">Grande</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const sortedWidgets = widgets
    .filter(w => w.visible)
    .sort((a, b) => a.position - b.position);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Dashboard Personalizável</h2>
          <p className="text-gray-600">Configure os widgets conforme sua necessidade</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center space-x-2">
            <Switch
              id="edit-mode"
              checked={editMode}
              onCheckedChange={setEditMode}
            />
            <Label htmlFor="edit-mode">Modo de Edição</Label>
          </div>
          <Badge variant={editMode ? "default" : "secondary"}>
            {editMode ? "Editando" : "Visualizando"}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {sortedWidgets.map(widget => {
          if (widget.type === 'stat') {
            return renderStatCard(widget);
          } else if (widget.type === 'chart') {
            return renderChartCard(widget);
          }
          return null;
        })}
      </div>

      {editMode && (
        <Card className="p-4">
          <h3 className="font-semibold mb-4">Configurações dos Widgets</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {widgets.map(widget => (
              <div key={widget.id} className="flex items-center justify-between p-2 border rounded">
                <span className="text-sm">{widget.title}</span>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={widget.visible}
                    onCheckedChange={(checked) => updateWidget(widget.id, { visible: checked })}
                  />
                  <span className="text-xs text-gray-500">Pos: {widget.position}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
