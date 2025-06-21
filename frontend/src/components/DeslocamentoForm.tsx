
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { Deslocamento, User, Veiculo } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { apiService } from "@/services/apiService";

interface DeslocamentoFormProps {
  deslocamento?: Deslocamento | null;
  onSave: (deslocamento: any) => void;
  onCancel: () => void;
}

export function DeslocamentoForm({ deslocamento, onSave, onCancel }: DeslocamentoFormProps) {
  const [formData, setFormData] = useState({
    idPessoa: deslocamento?.idPessoa || 0,
    idVeiculo: deslocamento?.idVeiculo || 0,
    kmInicial: deslocamento?.kmInicial || 0,
    dataHoraInicial: deslocamento?.dataHoraInicial ? 
      new Date(deslocamento.dataHoraInicial).toISOString().slice(0, 16) : 
      new Date().toISOString().slice(0, 16),
    observacoes: deslocamento?.observacoes || "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: pessoas = [] } = useQuery({
    queryKey: ['pessoas'],
    queryFn: apiService.getPessoas,
  });

  const { data: veiculos = [] } = useQuery({
    queryKey: ['veiculos'],
    queryFn: apiService.getVeiculos,
  });

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (formData.idPessoa === 0) {
      newErrors.idPessoa = "Pessoa é obrigatória";
    }

    if (formData.idVeiculo === 0) {
      newErrors.idVeiculo = "Veículo é obrigatório";
    }

    if (formData.kmInicial < 0) {
      newErrors.kmInicial = "KM inicial deve ser um número positivo";
    }

    if (!formData.dataHoraInicial) {
      newErrors.dataHoraInicial = "Data e hora inicial são obrigatórias";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      const dataToSend = {
        ...formData,
        dataHoraInicial: new Date(formData.dataHoraInicial).toISOString(),
      };
      onSave(dataToSend);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={onCancel}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {deslocamento ? "Editar Deslocamento" : "Novo Deslocamento"}
          </h1>
          <p className="text-gray-600 mt-2">
            {deslocamento ? "Atualize os dados do deslocamento" : "Preencha todos os campos obrigatórios"}
          </p>
        </div>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Dados do Deslocamento</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="idPessoa">Pessoa *</Label>
                <Select 
                  value={formData.idPessoa.toString()} 
                  onValueChange={(value) => handleInputChange('idPessoa', parseInt(value))}
                >
                  <SelectTrigger className={errors.idPessoa ? "border-red-500" : ""}>
                    <SelectValue placeholder="Selecione a pessoa" />
                  </SelectTrigger>
                  <SelectContent>
                    {pessoas.map(pessoa => (
                      <SelectItem key={pessoa.id} value={pessoa.id.toString()}>
                        {pessoa.nome} - {pessoa.cpf}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.idPessoa && <p className="text-sm text-red-500">{errors.idPessoa}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="idVeiculo">Veículo *</Label>
                <Select 
                  value={formData.idVeiculo.toString()} 
                  onValueChange={(value) => handleInputChange('idVeiculo', parseInt(value))}
                >
                  <SelectTrigger className={errors.idVeiculo ? "border-red-500" : ""}>
                    <SelectValue placeholder="Selecione o veículo" />
                  </SelectTrigger>
                  <SelectContent>
                    {veiculos.map(veiculo => (
                      <SelectItem key={veiculo.id} value={veiculo.id.toString()}>
                        {veiculo.placa} - {veiculo.modelo} ({veiculo.marca})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.idVeiculo && <p className="text-sm text-red-500">{errors.idVeiculo}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="kmInicial">KM Inicial *</Label>
                <Input
                  id="kmInicial"
                  type="number"
                  value={formData.kmInicial}
                  onChange={(e) => handleInputChange('kmInicial', parseFloat(e.target.value) || 0)}
                  min="0"
                  step="0.1"
                  className={errors.kmInicial ? "border-red-500" : ""}
                />
                {errors.kmInicial && <p className="text-sm text-red-500">{errors.kmInicial}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="dataHoraInicial">Data e Hora Inicial *</Label>
                <Input
                  id="dataHoraInicial"
                  type="datetime-local"
                  value={formData.dataHoraInicial}
                  onChange={(e) => handleInputChange('dataHoraInicial', e.target.value)}
                  className={errors.dataHoraInicial ? "border-red-500" : ""}
                />
                {errors.dataHoraInicial && <p className="text-sm text-red-500">{errors.dataHoraInicial}</p>}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="observacoes">Observações</Label>
                <Textarea
                  id="observacoes"
                  value={formData.observacoes}
                  onChange={(e) => handleInputChange('observacoes', e.target.value)}
                  placeholder="Observações sobre o deslocamento..."
                  rows={3}
                />
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {deslocamento ? "Atualizar" : "Criar Deslocamento"}
              </Button>
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}