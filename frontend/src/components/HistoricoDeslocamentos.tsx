
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Clock, Car, User } from "lucide-react";
import { Deslocamento } from "@/types";

interface HistoricoDeslocamentosProps {
  deslocamentos: Deslocamento[];
  titulo: string;
  showVeiculo?: boolean;
  showPessoa?: boolean;
}

export function HistoricoDeslocamentos({ 
  deslocamentos, 
  titulo, 
  showVeiculo = false, 
  showPessoa = false 
}: HistoricoDeslocamentosProps) {
  const formatDateTime = (date: Date | null | undefined) => {
    if (!date) return 'Não informado';
    return new Date(date).toLocaleString('pt-BR');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-blue-600" />
          {titulo}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {deslocamentos.length === 0 ? (
          <p className="text-gray-500 text-center py-4">Nenhum deslocamento encontrado</p>
        ) : (
          <div className="space-y-4">
            {deslocamentos.map((deslocamento) => (
              <div key={deslocamento.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-semibold text-lg">Deslocamento #{deslocamento.id}</h3>
                  <Badge variant={deslocamento.dataHoraFinal ? "default" : "secondary"}>
                    {deslocamento.dataHoraFinal ? "Finalizado" : "Em andamento"}
                  </Badge>
                </div>
                
                {(showVeiculo || showPessoa) && (
                  <div className="mb-3 pb-3 border-b">
                    {showVeiculo && deslocamento.placaVeiculo && (
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <Car className="h-4 w-4 text-blue-600" />
                        <span className="font-medium">Veículo:</span> 
                        {deslocamento.placaVeiculo} - {deslocamento.modeloVeiculo}
                      </div>
                    )}
                    {showPessoa && deslocamento.nomePessoa && (
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <User className="h-4 w-4 text-green-600" />
                        <span className="font-medium">Pessoa:</span> 
                        {deslocamento.nomePessoa}
                      </div>
                    )}
                  </div>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">KM Inicial:</span> {deslocamento.kmInicial}
                    </div>
                    {deslocamento.kmFinal && (
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-gray-500" />
                        <span className="font-medium">KM Final:</span> {deslocamento.kmFinal}
                      </div>
                    )}
                    {deslocamento.deslocamentoKM && (
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-green-600" />
                        <span className="font-medium">Distância:</span> {deslocamento.deslocamentoKM} km
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">Início:</span> {formatDateTime(deslocamento.dataHoraInicial)}
                    </div>
                    {deslocamento.dataHoraFinal && (
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-gray-500" />
                        <span className="font-medium">Fim:</span> {formatDateTime(deslocamento.dataHoraFinal)}
                      </div>
                    )}
                  </div>
                </div>

                {deslocamento.observacoes && (
                  <div className="mt-3 pt-3 border-t">
                    <span className="font-medium text-sm">Observações:</span>
                    <p className="text-gray-600 text-sm mt-1">{deslocamento.observacoes}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
