import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { FileText, Download, Filter, Calendar, Users, Car, Route, Fuel, BarChart3, TrendingUp, FileSpreadsheet } from "lucide-react";
import { apiService } from "@/services/apiService";
import { useToast } from "@/hooks/use-toast";
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

interface RelatorioConfig {
  id: string;
  nome: string;
  descricao: string;
  tipo: 'pessoas' | 'veiculos' | 'deslocamentos' | 'abastecimentos' | 'geral';
  icon: any;
  campos: string[];
  filtros: string[];
}

const tiposRelatorio: RelatorioConfig[] = [
  {
    id: 'pessoas-completo',
    nome: 'Relatório Completo de Pessoas',
    descricao: 'Lista detalhada de todas as pessoas cadastradas',
    tipo: 'pessoas',
    icon: Users,
    campos: ['id', 'nome', 'cpf', 'email', 'telefone', 'tipoPessoa', 'categoriaCnh', 'ativo'],
    filtros: ['status', 'tipo', 'cnh']
  },
  {
    id: 'pessoas-ativas',
    nome: 'Pessoas Ativas',
    descricao: 'Relatório apenas das pessoas ativas no sistema',
    tipo: 'pessoas',
    icon: Users,
    campos: ['id', 'nome', 'cpf', 'email', 'telefone', 'tipoPessoa'],
    filtros: ['tipo', 'cnh']
  },
  {
    id: 'veiculos-completo',
    nome: 'Relatório Completo de Veículos',
    descricao: 'Lista detalhada de todos os veículos cadastrados',
    tipo: 'veiculos',
    icon: Car,
    campos: ['id', 'placa', 'marca', 'modelo', 'ano', 'cor', 'tipo', 'combustivel', 'km'],
    filtros: ['tipo', 'combustivel', 'marca']
  },
  {
    id: 'veiculos-por-tipo',
    nome: 'Veículos por Tipo',
    descricao: 'Relatório agrupado por tipo de veículo',
    tipo: 'veiculos',
    icon: Car,
    campos: ['tipo', 'placa', 'marca', 'modelo', 'km'],
    filtros: ['tipo']
  },
  {
    id: 'deslocamentos-completo',
    nome: 'Relatório Completo de Deslocamentos',
    descricao: 'Lista detalhada de todos os deslocamentos',
    tipo: 'deslocamentos',
    icon: Route,
    campos: ['id', 'nomePessoa', 'placaVeiculo', 'kmInicial', 'kmFinal', 'deslocamentoKM', 'dataHoraInicial', 'dataHoraFinal'],
    filtros: ['status', 'periodo', 'pessoa', 'veiculo']
  },
  {
    id: 'deslocamentos-finalizados',
    nome: 'Deslocamentos Finalizados',
    descricao: 'Relatório apenas dos deslocamentos concluídos',
    tipo: 'deslocamentos',
    icon: Route,
    campos: ['id', 'nomePessoa', 'placaVeiculo', 'deslocamentoKM', 'dataHoraInicial', 'dataHoraFinal'],
    filtros: ['periodo', 'pessoa', 'veiculo']
  },
  {
    id: 'deslocamentos-ativos',
    nome: 'Deslocamentos Ativos',
    descricao: 'Relatório dos deslocamentos em andamento',
    tipo: 'deslocamentos',
    icon: Route,
    campos: ['id', 'nomePessoa', 'placaVeiculo', 'kmInicial', 'dataHoraInicial'],
    filtros: ['pessoa', 'veiculo']
  },
  {
    id: 'abastecimentos-completo',
    nome: 'Relatório Completo de Abastecimentos',
    descricao: 'Lista detalhada de todos os abastecimentos',
    tipo: 'abastecimentos',
    icon: Fuel,
    campos: ['id', 'placaVeiculo', 'tipoCombustivel', 'quantidade', 'valorAbastecido', 'dataAbastecimento'],
    filtros: ['periodo', 'veiculo', 'combustivel']
  },
  {
    id: 'abastecimentos-por-veiculo',
    nome: 'Abastecimentos por Veículo',
    descricao: 'Relatório agrupado por veículo',
    tipo: 'abastecimentos',
    icon: Fuel,
    campos: ['placaVeiculo', 'tipoCombustivel', 'quantidade', 'valorAbastecido', 'dataAbastecimento'],
    filtros: ['veiculo', 'combustivel']
  },
  {
    id: 'consumo-combustivel',
    nome: 'Relatório de Consumo',
    descricao: 'Análise do consumo de combustível e energia',
    tipo: 'abastecimentos',
    icon: TrendingUp,
    campos: ['tipoCombustivel', 'quantidade', 'valorAbastecido'],
    filtros: ['periodo', 'combustivel']
  },
  {
    id: 'relatorio-geral',
    nome: 'Relatório Geral do Sistema',
    descricao: 'Visão geral com estatísticas e resumos',
    tipo: 'geral',
    icon: BarChart3,
    campos: ['modulo', 'total', 'ativos', 'inativos'],
    filtros: ['periodo']
  }
];

export function RelatoriosSystem() {
  const [relatoriosSelecionados, setRelatoriosSelecionados] = useState<string[]>([]);
  const [dadosRelatorio, setDadosRelatorio] = useState<any[]>([]);
  const [filtros, setFiltros] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [mesclageHabilitada, setMesclageHabilitada] = useState(false);
  const { toast } = useToast();

  const gerarRelatorio = async () => {
    if (relatoriosSelecionados.length === 0) {
      toast({
        title: "Erro",
        description: "Selecione pelo menos um tipo de relatório",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      let todosOsDados: any[] = [];
      
      for (const relatorioId of relatoriosSelecionados) {
        const config = tiposRelatorio.find(t => t.id === relatorioId);
        if (!config) continue;

        let dados: any[] = [];
        
        switch (config.tipo) {
          case 'pessoas':
            dados = await apiService.getPessoas();
            if (config.id === 'pessoas-ativas') {
              dados = dados.filter(p => p.ativo === true);
            }
            dados = dados.map(d => ({ ...d, _relatorio: config.nome }));
            break;
          case 'veiculos':
            dados = await apiService.getVeiculos();
            dados = dados.map(d => ({ ...d, _relatorio: config.nome }));
            break;
          case 'deslocamentos':
            dados = await apiService.getDeslocamentos();
            if (config.id === 'deslocamentos-finalizados') {
              dados = dados.filter(d => d.dataHoraFinal);
            } else if (config.id === 'deslocamentos-ativos') {
              dados = dados.filter(d => !d.dataHoraFinal);
            }
            dados = dados.map(d => ({ ...d, _relatorio: config.nome }));
            break;
          case 'abastecimentos':
            dados = await apiService.getAbastecimentos();
            dados = dados.map(d => ({ ...d, _relatorio: config.nome }));
            break;
          case 'geral':
            const [pessoas, veiculos, deslocamentos, abastecimentos] = await Promise.all([
              apiService.getPessoas(),
              apiService.getVeiculos(),
              apiService.getDeslocamentos(),
              apiService.getAbastecimentos()
            ]);
            dados = [
              {
                modulo: 'Pessoas',
                total: pessoas.length,
                ativos: pessoas.filter(p => p.ativo === true).length,
                inativos: pessoas.filter(p => p.ativo !== true).length
              },
              {
                modulo: 'Veículos',
                total: veiculos.length,
                ativos: veiculos.length,
                inativos: 0
              },
              {
                modulo: 'Deslocamentos',
                total: deslocamentos.length,
                ativos: deslocamentos.filter(d => !d.dataHoraFinal).length,
                inativos: deslocamentos.filter(d => d.dataHoraFinal).length
              },
              {
                modulo: 'Abastecimentos',
                total: abastecimentos.length,
                ativos: abastecimentos.length,
                inativos: 0
              }
            ];
            break;
        }

        // Aplicar filtros de data se especificados
        if (dataInicio || dataFim) {
          dados = dados.filter(item => {
            let dataItem: Date | null = null;
            
            if (config.tipo === 'deslocamentos' && item.dataHoraInicial) {
              dataItem = new Date(item.dataHoraInicial);
            } else if (config.tipo === 'abastecimentos' && item.dataAbastecimento) {
              dataItem = new Date(item.dataAbastecimento);
            }
            
            if (!dataItem) return true;
            
            if (dataInicio && dataItem < new Date(dataInicio)) return false;
            if (dataFim && dataItem > new Date(dataFim)) return false;
            
            return true;
          });
        }

        if (mesclageHabilitada) {
          todosOsDados = [...todosOsDados, ...dados];
        } else {
          todosOsDados = dados; // Apenas o último se não for mesclagem
        }
      }

      setDadosRelatorio(todosOsDados);
      
      toast({
        title: "Relatório gerado",
        description: `${todosOsDados.length} registros encontrados`,
      });
      
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao gerar relatório",
        variant: "destructive"
      });
      console.error('Erro ao gerar relatório:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportarPDF = () => {
    if (dadosRelatorio.length === 0) return;

    const doc = new jsPDF();
    const config = tiposRelatorio.find(t => relatoriosSelecionados.includes(t.id));
    
    doc.setFontSize(16);
    doc.text(mesclageHabilitada ? 'Relatório Consolidado' : config?.nome || 'Relatório', 14, 22);
    
    doc.setFontSize(10);
    doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, 14, 30);
    doc.text(`Total de registros: ${dadosRelatorio.length}`, 14, 36);

    const campos = mesclageHabilitada 
      ? ['_relatorio', ...Object.keys(dadosRelatorio[0] || {}).filter(k => k !== '_relatorio')]
      : config?.campos || Object.keys(dadosRelatorio[0] || {});

    const headers = campos.map(campo => 
      campo.replace(/([A-Z])/g, ' $1').trim().replace(/^./, str => str.toUpperCase())
    );

    const rows = dadosRelatorio.map(item => 
      campos.map(campo => {
        let valor = item[campo];
        if (valor instanceof Date) {
          valor = valor.toLocaleString('pt-BR');
        } else if (typeof valor === 'boolean') {
          valor = valor ? 'Sim' : 'Não';
        }
        return valor || '';
      })
    );

    (doc as any).autoTable({
      head: [headers],
      body: rows,
      startY: 45,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [59, 130, 246] }
    });

    const nomeArquivo = mesclageHabilitada 
      ? 'Relatorio_Consolidado.pdf'
      : `${config?.nome.replace(/\s+/g, '_')}.pdf`;
    
    doc.save(nomeArquivo);
  };

  const exportarExcel = () => {
    if (dadosRelatorio.length === 0) return;

    const config = tiposRelatorio.find(t => relatoriosSelecionados.includes(t.id));
    const campos = mesclageHabilitada 
      ? ['_relatorio', ...Object.keys(dadosRelatorio[0] || {}).filter(k => k !== '_relatorio')]
      : config?.campos || Object.keys(dadosRelatorio[0] || {});

    const dadosFormatados = dadosRelatorio.map(item => {
      const obj: any = {};
      campos.forEach(campo => {
        let valor = item[campo];
        if (valor instanceof Date) {
          valor = valor.toLocaleString('pt-BR');
        } else if (typeof valor === 'boolean') {
          valor = valor ? 'Sim' : 'Não';
        }
        obj[campo.replace(/([A-Z])/g, ' $1').trim()] = valor || '';
      });
      return obj;
    });

    const ws = XLSX.utils.json_to_sheet(dadosFormatados);
    const wb = XLSX.utils.book_new();
    
    const nomeAba = mesclageHabilitada ? 'Consolidado' : config?.nome || 'Dados';
    XLSX.utils.book_append_sheet(wb, ws, nomeAba);

    const nomeArquivo = mesclageHabilitada 
      ? 'Relatorio_Consolidado.xlsx'
      : `${config?.nome.replace(/\s+/g, '_')}.xlsx`;
    
    XLSX.writeFile(wb, nomeArquivo);
  };

  const exportarCSV = () => {
    if (dadosRelatorio.length === 0) return;

    const config = tiposRelatorio.find(t => relatoriosSelecionados.includes(t.id));
    if (!config) return;

    const headers = config.campos.join(',');
    const rows = dadosRelatorio.map(item => 
      config.campos.map(campo => {
        let valor = item[campo];
        if (valor instanceof Date) {
          valor = valor.toLocaleString('pt-BR');
        } else if (typeof valor === 'boolean') {
          valor = valor ? 'Sim' : 'Não';
        }
        return `"${valor || ''}"`;
      }).join(',')
    );
    
    const csvContent = [headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${config.nome.replace(/\s+/g, '_')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderTabela = () => {
    if (dadosRelatorio.length === 0) return null;

    const config = tiposRelatorio.find(t => relatoriosSelecionados.includes(t.id));
    if (!config) return null;

    return (
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              {config.campos.map(campo => (
                <TableHead key={campo} className="capitalize">
                  {campo.replace(/([A-Z])/g, ' $1').trim()}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {dadosRelatorio.map((item, index) => (
              <TableRow key={index}>
                {config.campos.map(campo => (
                  <TableCell key={campo}>
                    {typeof item[campo] === 'boolean' ? (
                      <Badge variant={item[campo] ? "default" : "secondary"}>
                        {item[campo] ? "Ativo" : "Inativo"}
                      </Badge>
                    ) : item[campo] instanceof Date ? (
                      item[campo].toLocaleString('pt-BR')
                    ) : campo.includes('data') && item[campo] ? (
                      new Date(item[campo]).toLocaleString('pt-BR')
                    ) : (
                      item[campo] || '-'
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Sistema de Relatórios</h1>
        <p className="text-gray-600 mt-2">Gere relatórios personalizados com exportação em PDF, Excel e CSV</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Configurações
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Tipos de Relatório</Label>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {tiposRelatorio.map(tipo => {
                  const Icon = tipo.icon;
                  return (
                    <div key={tipo.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={tipo.id}
                        checked={relatoriosSelecionados.includes(tipo.id)}
                        onCheckedChange={(checked) => {
                          if (checked === true) {
                            setRelatoriosSelecionados(prev => [...prev, tipo.id]);
                          } else {
                            setRelatoriosSelecionados(prev => prev.filter(id => id !== tipo.id));
                          }
                        }}
                      />
                      <label htmlFor={tipo.id} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        {tipo.nome}
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="mesclagem"
                checked={mesclageHabilitada}
                onCheckedChange={(checked) => setMesclageHabilitada(checked === true)}
              />
              <Label htmlFor="mesclagem">Mesclar relatórios selecionados</Label>
            </div>

            <div className="space-y-2">
              <Label>Data Início</Label>
              <Input
                type="date"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Data Fim</Label>
              <Input
                type="date"
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Button 
                onClick={gerarRelatorio} 
                disabled={loading}
                className="w-full"
              >
                {loading ? "Gerando..." : "Gerar Relatório"}
              </Button>
              
              {dadosRelatorio.length > 0 && (
                <div className="space-y-2">
                  <Button 
                    onClick={exportarPDF}
                    variant="outline"
                    className="w-full"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Exportar PDF
                  </Button>
                  <Button 
                    onClick={exportarExcel}
                    variant="outline"
                    className="w-full"
                  >
                    <FileSpreadsheet className="h-4 w-4 mr-2" />
                    Exportar Excel
                  </Button>
                  <Button 
                    onClick={exportarCSV}
                    variant="outline"
                    className="w-full"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Exportar CSV
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-3">
          {relatoriosSelecionados.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  {mesclageHabilitada ? "Relatório Consolidado" : tiposRelatorio.find(t => relatoriosSelecionados.includes(t.id))?.nome}
                </CardTitle>
                <CardDescription>
                  {mesclageHabilitada 
                    ? `Dados consolidados de ${relatoriosSelecionados.length} tipos de relatório`
                    : tiposRelatorio.find(t => relatoriosSelecionados.includes(t.id))?.descricao
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                {dadosRelatorio.length > 0 ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-gray-600">
                        {dadosRelatorio.length} registro(s) encontrado(s)
                      </p>
                      <Badge variant="outline">
                        {new Date().toLocaleDateString('pt-BR')}
                      </Badge>
                    </div>
                    {renderTabela()}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">
                      {loading ? "Gerando relatório..." : "Clique em 'Gerar Relatório' para visualizar os dados"}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {tiposRelatorio.slice(0, 4).map(tipo => {
          const Icon = tipo.icon;
          return (
            <Card 
              key={tipo.id}
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setRelatoriosSelecionados([tipo.id])}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Icon className="h-5 w-5 text-blue-600" />
                  <CardTitle className="text-sm">{tipo.nome}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-gray-600">{tipo.descricao}</p>
                <Badge variant="outline" className="mt-2 capitalize">
                  {tipo.tipo}
                </Badge>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
