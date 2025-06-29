
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Edit, Trash2, Fuel } from "lucide-react";
import { Veiculo, Deslocamento, Abastecimento } from "@/types";
import { HistoricoDeslocamentos } from "./HistoricoDeslocamentos";
import { apiService } from "@/services/apiService";

interface VeiculoDetailsProps {
  veiculo: Veiculo;
  onEdit: () => void;
  onDelete: () => void;
  onBack: () => void;
}

export function VeiculoDetails({ veiculo, onEdit, onDelete, onBack }: VeiculoDetailsProps) {
  const [historicoDeslocamentos, setHistoricoDeslocamentos] = useState<Deslocamento[]>([]);
  const [historicoAbastecimentos, setHistoricoAbastecimentos] = useState<Abastecimento[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistoricos();
  }, [veiculo.id]);

  const loadHistoricos = async () => {
    try {
      setLoading(true);
      const [deslocamentos, abastecimentos] = await Promise.all([
        apiService.getHistoricoDeslocamentosVeiculo(veiculo.id).catch(() => []),
        apiService.getAbastecimentos().then(data => 
          data.filter(a => a.idVeiculo === veiculo.id)
        ).catch(() => [])
      ]);
      setHistoricoDeslocamentos(deslocamentos);
      setHistoricoAbastecimentos(abastecimentos);
    } catch (error) {
      console.error('Erro ao carregar históricos:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR').format(new Date(date));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Detalhes do Veículo</h1>
            <p className="text-gray-600 mt-2">Informações completas do cadastro</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button onClick={onEdit} className="bg-blue-600 hover:bg-blue-700">
            <Edit className="h-4 w-4 mr-2" />
            Editar
          </Button>
          <Button 
            onClick={onDelete} 
            variant="outline" 
            className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Excluir
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Identificação</CardTitle>
              <Badge variant="outline" className="capitalize">
                {veiculo.tipo}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-500">Placa</label>
              <p className="text-2xl font-bold text-gray-900 font-mono">{veiculo.placa}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500">Modelo</label>
              <p className="text-lg font-semibold text-gray-900">{veiculo.modelo}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500">Marca</label>
              <p className="text-gray-900">{veiculo.marca}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500">ID do Sistema</label>
              <p className="text-gray-900 font-mono text-sm">{veiculo.id}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Especificações</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-500">Ano</label>
              <p className="text-lg font-semibold text-gray-900">{veiculo.ano}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500">Cor</label>
              <p className="text-gray-900 capitalize">{veiculo.cor}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500">Combustível</label>
              <p className="text-gray-900 capitalize">{veiculo.combustivel}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500">Quilometragem</label>
              <p className="text-lg font-semibold text-gray-900">
                {veiculo.KM.toLocaleString()} km
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        {loading ? (
          <Card>
            <CardContent className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2">Carregando históricos...</span>
            </CardContent>
          </Card>
        ) : (
          <Tabs defaultValue="deslocamentos" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="deslocamentos">Histórico de Deslocamentos</TabsTrigger>
              <TabsTrigger value="abastecimentos">Histórico de Abastecimentos</TabsTrigger>
            </TabsList>

            <TabsContent value="deslocamentos">
              <HistoricoDeslocamentos 
                deslocamentos={historicoDeslocamentos}
                titulo={`Histórico de Deslocamentos - ${veiculo.placa}`}
                showPessoa={true}
              />
            </TabsContent>

            <TabsContent value="abastecimentos">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Fuel className="h-5 w-5" />
                    Histórico de Abastecimentos - {veiculo.placa}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {historicoAbastecimentos.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Fuel className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Nenhum abastecimento registrado para este veículo.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {historicoAbastecimentos
                        .sort((a, b) => new Date(b.dataAbastecimento).getTime() - new Date(a.dataAbastecimento).getTime())
                        .map((abastecimento) => (
                        <div key={abastecimento.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start mb-3">
                            <h3 className="font-semibold text-lg">ID {abastecimento.id}</h3>
                            <Badge variant="outline" className="capitalize">
                              {abastecimento.tipoCombustivel}
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            <div>
                              <p><span className="font-medium">Data:</span> {formatDate(abastecimento.dataAbastecimento)}</p>
                              <p><span className="font-medium">Tipo:</span> <span className="capitalize">{abastecimento.tipoCombustivel}</span></p>
                            </div>
                            
                            <div>
                              <p><span className="font-medium">Quantidade:</span> {abastecimento.quantidade} {abastecimento.unidade}</p>
                              <p><span className="font-medium">Valor:</span> {formatCurrency(abastecimento.valorAbastecido)}</p>
                            </div>
                            
                            <div>
                              <p><span className="font-medium">KM:</span> {abastecimento.ultimoKm.toLocaleString()}</p>
                              <p><span className="font-medium">Preço/Unidade:</span> {formatCurrency(abastecimento.valorAbastecido / abastecimento.quantidade)}</p>
                            </div>
                          </div>

                          {abastecimento.observacoes && (
                            <div className="mt-3 pt-3 border-t">
                              <span className="font-medium text-sm">Observações:</span>
                              <p className="text-gray-600 text-sm mt-1">{abastecimento.observacoes}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}