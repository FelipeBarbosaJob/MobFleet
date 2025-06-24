import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
import { Veiculo, Deslocamento } from "@/types";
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistorico();
  }, [veiculo.id]);

  const loadHistorico = async () => {
    try {
      setLoading(true);
      const historico = await apiService.getHistoricoDeslocamentosVeiculo(veiculo.id);
      setHistoricoDeslocamentos(historico);
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
    } finally {
      setLoading(false);
    }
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
              <span className="ml-2">Carregando histórico...</span>
            </CardContent>
          </Card>
        ) : (
          <HistoricoDeslocamentos 
            deslocamentos={historicoDeslocamentos}
            titulo={`Histórico de Deslocamentos - ${veiculo.placa}`}
            showPessoa={true}
          />
        )}
      </div>
    </div>
  );
}