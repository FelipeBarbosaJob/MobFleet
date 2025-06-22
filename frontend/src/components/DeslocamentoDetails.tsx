import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Edit, Trash2, CheckCircle } from "lucide-react";
import { Deslocamento } from "@/types";

interface DeslocamentoDetailsProps {
  deslocamento: Deslocamento;
  onBack: () => void;
  onEdit: () => void;
  onFinalizar?: () => void;
}

export function DeslocamentoDetails({ deslocamento, onBack, onEdit, onFinalizar }: DeslocamentoDetailsProps) {
  const formatDateTime = (date: Date | null | undefined) => {
    if (!date) return 'Não informado';
    return new Date(date).toLocaleString('pt-BR');
  };

  const isDeslocamentoFinalizado = deslocamento.kmFinal !== undefined && deslocamento.kmFinal !== null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Detalhes do Deslocamento #{deslocamento.id}
            </h1>
            <p className="text-gray-600 mt-2">
              Status: {isDeslocamentoFinalizado ? 'Finalizado' : 'Em Andamento'}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {!isDeslocamentoFinalizado && onFinalizar && (
            <Button onClick={onFinalizar} className="bg-green-600 hover:bg-green-700">
              <CheckCircle className="h-4 w-4 mr-2" />
              Finalizar
            </Button>
          )}
          <Button onClick={onEdit} className="bg-blue-600 hover:bg-blue-700">
            <Edit className="h-4 w-4 mr-2" />
            Editar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Informações Gerais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-500">ID do Deslocamento</label>
              <p className="text-lg font-semibold">{deslocamento.id}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500">Pessoa</label>
              <p className="text-lg">
                {deslocamento.nomePessoa || `ID: ${deslocamento.idPessoa}`}
              </p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500">Veículo</label>
              <p className="text-lg">
                {deslocamento.placaVeiculo && deslocamento.modeloVeiculo 
                  ? `${deslocamento.placaVeiculo} - ${deslocamento.modeloVeiculo}`
                  : `ID: ${deslocamento.idVeiculo}`
                }
              </p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-500">Status</label>
              <p className={`text-lg font-semibold ${
                isDeslocamentoFinalizado ? 'text-green-600' : 'text-yellow-600'
              }`}>
                {isDeslocamentoFinalizado ? 'Finalizado' : 'Em Andamento'}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Dados do Trajeto</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-500">KM Inicial</label>
              <p className="text-lg font-semibold">{deslocamento.kmInicial} km</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500">Data/Hora Inicial</label>
              <p className="text-lg">{formatDateTime(deslocamento.dataHoraInicial)}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500">KM Final</label>
              <p className="text-lg font-semibold">
                {deslocamento.kmFinal ? `${deslocamento.kmFinal} km` : 'Não informado'}
              </p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500">Data/Hora Final</label>
              <p className="text-lg">{formatDateTime(deslocamento.dataHoraFinal)}</p>
            </div>

            {deslocamento.deslocamentoKM && (
              <div>
                <label className="text-sm font-medium text-gray-500">Total Percorrido</label>
                <p className="text-lg font-semibold text-blue-600">
                  {deslocamento.deslocamentoKM} km
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {deslocamento.observacoes && (
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Observações</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 whitespace-pre-wrap">
                {deslocamento.observacoes}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
