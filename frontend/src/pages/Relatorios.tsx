import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Download, Filter, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Deslocamento } from "@/types";
import { apiService } from "@/services/apiService";
import { useQuery } from "@tanstack/react-query";
import { saveAs } from "file-saver";

const Relatorios = () => {
  const [filtros, setFiltros] = useState({
    dataInicio: "",
    dataFim: "",
    idPessoa: "",
    idVeiculo: "",
  });
  const [deslocamentosFiltrados, setDeslocamentosFiltrados] = useState<Deslocamento[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const { data: pessoas = [] } = useQuery({
    queryKey: ['pessoas'],
    queryFn: apiService.getPessoas,
  });

  const { data: veiculos = [] } = useQuery({
    queryKey: ['veiculos'],
    queryFn: apiService.getVeiculos,
  });

  const { data: todosDeslocamentos = [] } = useQuery({
    queryKey: ['deslocamentos'],
    queryFn: apiService.getDeslocamentos,
  });

  const handleFiltroChange = (campo: string, valor: string) => {
    setFiltros(prev => ({ ...prev, [campo]: valor }));
  };

  const aplicarFiltros = () => {
    setLoading(true);

    let resultados = [...todosDeslocamentos];

    if (filtros.dataInicio) {
      const dataInicio = new Date(filtros.dataInicio);
      resultados = resultados.filter(d => new Date(d.dataHoraInicial) >= dataInicio);
    }

    if (filtros.dataFim) {
      const dataFim = new Date(filtros.dataFim);
      dataFim.setHours(23, 59, 59, 999);
      resultados = resultados.filter(d => new Date(d.dataHoraInicial) <= dataFim);
    }

    if (filtros.idPessoa) {
      resultados = resultados.filter(d => d.idPessoa === parseInt(filtros.idPessoa));
    }

    if (filtros.idVeiculo) {
      resultados = resultados.filter(d => d.idVeiculo === parseInt(filtros.idVeiculo));
    }

    setDeslocamentosFiltrados(resultados);
    setLoading(false);

    toast({
      title: "Filtros aplicados",
      description: `${resultados.length} deslocamento(s) encontrado(s)`,
    });
  };

  const limparFiltros = () => {
    setFiltros({
      dataInicio: "",
      dataFim: "",
      idPessoa: "",
      idVeiculo: "",
    });
    setDeslocamentosFiltrados([]);
  };

  const exportarExcel = async () => {
    try {
      const blob = await apiService.gerarRelatorioExcel();
      saveAs(blob, `relatorio_deslocamentos_${new Date().toISOString().split('T')[0]}.xlsx`);

      toast({
        title: "Relatório exportado",
        description: "Arquivo Excel baixado com sucesso",
      });
    } catch (error) {
      toast({
        title: "Erro ao exportar",
        description: "Não foi possível gerar o relatório Excel",
        variant: "destructive",
      });
      console.error(error);
    }
  };

  const exportarCSV = () => {
    if (deslocamentosFiltrados.length === 0) {
      toast({
        title: "Nenhum dado para exportar",
        description: "Aplique filtros primeiro para gerar relatório",
        variant: "destructive",
      });
      return;
    }

    const headers = [
      "ID",
      "Pessoa",
      "Veículo",
      "Placa",
      "KM Inicial",
      "KM Final",
      "Distância (KM)",
      "Data Início",
      "Data Fim",
      "Status",
      "Observações",
    ];

    const csvContent = [
      headers.join(","),
      ...deslocamentosFiltrados.map(d => [
        d.id,
        `"${d.nomePessoa}"`,
        `"${d.modeloVeiculo}"`,
        d.placaVeiculo,
        d.kmInicial,
        d.kmFinal || "",
        d.deslocamentoKM || "",
        `"${new Date(d.dataHoraInicial).toLocaleString()}"`,
        d.dataHoraFinal ? `"${new Date(d.dataHoraFinal).toLocaleString()}"` : "",
        d.dataHoraFinal ? "Finalizado" : "Em andamento",
        `"${d.observacoes || ""}"`,
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `relatorio_deslocamentos_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Relatório exportado",
      description: "Arquivo CSV baixado com sucesso",
    });
  };

  const calcularEstatisticas = () => {
    const finalizados = deslocamentosFiltrados.filter(d => d.dataHoraFinal);
    const emAndamento = deslocamentosFiltrados.filter(d => !d.dataHoraFinal);
    const totalKm = finalizados.reduce((sum, d) => sum + (d.deslocamentoKM || 0), 0);

    return {
      total: deslocamentosFiltrados.length,
      finalizados: finalizados.length,
      emAndamento: emAndamento.length,
      totalKm: totalKm.toFixed(1),
    };
  };

  const stats = calcularEstatisticas();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-gray-600 mt-2">Geração de relatórios de deslocamentos</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={exportarExcel} variant="outline" disabled={deslocamentosFiltrados.length === 0}>
            <Download className="h-4 w-4 mr-2" />
            Exportar Excel
          </Button>
          <Button onClick={exportarCSV} variant="outline" disabled={deslocamentosFiltrados.length === 0}>
            <Download className="h-4 w-4 mr-2" />
            Exportar CSV
          </Button>
        </div>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dataInicio">Data Início</Label>
              <Input id="dataInicio" type="date" value={filtros.dataInicio} onChange={(e) => handleFiltroChange("dataInicio", e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dataFim">Data Fim</Label>
              <Input id="dataFim" type="date" value={filtros.dataFim} onChange={(e) => handleFiltroChange("dataFim", e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pessoa">Pessoa</Label>
              <Select value={filtros.idPessoa} onValueChange={(value) => handleFiltroChange("idPessoa", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Todas as pessoas" />
                </SelectTrigger>
                <SelectContent>
                  {pessoas.map((p) => (
                    <SelectItem key={p.id} value={p.id.toString()}>
                      {p.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="veiculo">Veículo</Label>
              <Select value={filtros.idVeiculo} onValueChange={(value) => handleFiltroChange("idVeiculo", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos os veículos" />
                </SelectTrigger>
                <SelectContent>
                  {veiculos.map((v) => (
                    <SelectItem key={v.id} value={v.id.toString()}>
                      {v.placa} - {v.modelo}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-2 mt-4">
            <Button onClick={aplicarFiltros} disabled={loading}>
              <Filter className="h-4 w-4 mr-2" />
              {loading ? "Aplicando..." : "Aplicar Filtros"}
            </Button>
            <Button variant="outline" onClick={limparFiltros}>
              Limpar Filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Estatísticas */}
      {deslocamentosFiltrados.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card><CardContent className="p-4"><div className="text-2xl font-bold text-blue-600">{stats.total}</div><p className="text-sm text-gray-600">Total de Deslocamentos</p></CardContent></Card>
          <Card><CardContent className="p-4"><div className="text-2xl font-bold text-green-600">{stats.finalizados}</div><p className="text-sm text-gray-600">Finalizados</p></CardContent></Card>
          <Card><CardContent className="p-4"><div className="text-2xl font-bold text-orange-600">{stats.emAndamento}</div><p className="text-sm text-gray-600">Em Andamento</p></CardContent></Card>
          <Card><CardContent className="p-4"><div className="text-2xl font-bold text-purple-600">{stats.totalKm}</div><p className="text-sm text-gray-600">Total KM</p></CardContent></Card>
        </div>
      )}

      {/* Resultados */}
      {deslocamentosFiltrados.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Resultados ({deslocamentosFiltrados.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {deslocamentosFiltrados.map((d) => (
                <div key={d.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-semibold text-lg">Deslocamento #{d.id}</h3>
                    <Badge variant={d.dataHoraFinal ? "default" : "secondary"}>
                      {d.dataHoraFinal ? "Finalizado" : "Em andamento"}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p><span className="font-medium">Pessoa:</span> {d.nomePessoa}</p>
                      <p><span className="font-medium">Veículo:</span> {d.placaVeiculo} - {d.modeloVeiculo}</p>
                    </div>
                    <div>
                      <p><span className="font-medium">KM Inicial:</span> {d.kmInicial}</p>
                      {d.kmFinal && <p><span className="font-medium">KM Final:</span> {d.kmFinal}</p>}
                      {d.deslocamentoKM && <p><span className="font-medium">Distância:</span> {d.deslocamentoKM} km</p>}
                    </div>
                    <div>
                      <p><span className="font-medium">Início:</span> {new Date(d.dataHoraInicial).toLocaleString()}</p>
                      {d.dataHoraFinal && <p><span className="font-medium">Fim:</span> {new Date(d.dataHoraFinal).toLocaleString()}</p>}
                    </div>
                  </div>
                  {d.observacoes && (
                    <div className="mt-3 pt-3 border-t">
                      <span className="font-medium text-sm">Observações:</span>
                      <p className="text-gray-600 text-sm mt-1">{d.observacoes}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {deslocamentosFiltrados.length === 0 && (filtros.dataInicio || filtros.idPessoa || filtros.idVeiculo) && (
        <Card>
          <CardContent className="text-center py-12">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum deslocamento encontrado</h3>
            <p className="text-gray-600">Tente ajustar os filtros ou verificar o período selecionado</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Relatorios;
