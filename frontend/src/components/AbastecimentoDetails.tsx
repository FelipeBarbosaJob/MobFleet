
import { X, Fuel, Calendar, DollarSign, Gauge, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Abastecimento } from "@/types";

interface AbastecimentoDetailsProps {
  abastecimento: Abastecimento;
  onEdit: () => void;
  onDelete?: () => void;
  onBack: () => void;
}

const AbastecimentoDetails = ({ abastecimento, onEdit, onDelete, onBack }: AbastecimentoDetailsProps) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(new Date(date));
  };

  const precoLitro = abastecimento.quantidade > 0 
    ? abastecimento.valorAbastecido / abastecimento.quantidade 
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={onBack}>
            ← Voltar
          </Button>
          <div className="flex items-center gap-2">
            <Fuel className="h-6 w-6 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Detalhes do Abastecimento</h1>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onEdit}>
            <Edit className="h-4 w-4 mr-2" />
            Editar
          </Button>
          {onDelete && (
            <Button variant="outline" onClick={onDelete} className="text-red-600 hover:text-red-700">
              <Trash2 className="h-4 w-4 mr-2" />
              Excluir
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Informações do Veículo */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gauge className="h-4 w-4" />
              Veículo
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <span className="font-medium text-gray-600">Placa:</span>
              <span className="ml-2">{abastecimento.placaVeiculo || 'N/A'}</span>
            </div>
            <div>
              <span className="font-medium text-gray-600">Modelo:</span>
              <span className="ml-2">{abastecimento.modeloVeiculo || 'N/A'}</span>
            </div>
          </CardContent>
        </Card>

        {/* Informações do Abastecimento */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Fuel className="h-4 w-4" />
              Combustível
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <span className="font-medium text-gray-600">Tipo:</span>
              <span className="ml-2 capitalize">{abastecimento.tipoCombustivel}</span>
            </div>
            <div>
              <span className="font-medium text-gray-600">Quantidade:</span>
              <span className="ml-2">{abastecimento.quantidade} {abastecimento.unidade}</span>
            </div>
          </CardContent>
        </Card>

        {/* Informações Financeiras */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Valores
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <span className="font-medium text-gray-600">Valor Total:</span>
              <span className="ml-2 font-semibold text-green-700">
                {formatCurrency(abastecimento.valorAbastecido)}
              </span>
            </div>
            <div>
              <span className="font-medium text-gray-600">
                Preço por {abastecimento.unidade}:
              </span>
              <span className="ml-2 text-green-700">
                {formatCurrency(precoLitro)}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Informações da Data e KM */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Data e Quilometragem
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <span className="font-medium text-gray-600">Data:</span>
              <span className="ml-2">{formatDate(abastecimento.dataAbastecimento)}</span>
            </div>
            <div>
              <span className="font-medium text-gray-600">KM no abastecimento:</span>
              <span className="ml-2">{abastecimento.ultimoKm.toLocaleString()} km</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Observações */}
      {abastecimento.observacoes && (
        <Card>
          <CardHeader>
            <CardTitle>Observações</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">
              {abastecimento.observacoes}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AbastecimentoDetails;
