
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Clock } from "lucide-react";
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
    kmInicial: deslocamento?.kmInicial || "",
    dataHoraInicial: deslocamento?.dataHoraInicial ? 
      new Date(deslocamento.dataHoraInicial).toISOString().slice(0, 16) : 
      new Date().toISOString().slice(0, 16),
    observacoes: deslocamento?.observacoes || "",
    kmFinal: deslocamento?.kmFinal || "",
    dataHoraFinal: deslocamento?.dataHoraFinal ? 
      new Date(deslocamento.dataHoraFinal).toISOString().slice(0, 16) : 
      "",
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

  const { data: deslocamentos = [] } = useQuery({
    queryKey: ['deslocamentos'],
    queryFn: apiService.getDeslocamentos,
  });

  // Filter out people and vehicles already in active displacements (except current one being edited)
  const deslocamentosAtivos = deslocamentos.filter(d => 
    !d.dataHoraFinal && (!deslocamento || d.id !== deslocamento.id)
  );
  const pessoasEmUso = deslocamentosAtivos.map(d => d.idPessoa);
  const veiculosEmUso = deslocamentosAtivos.map(d => d.idVeiculo);

  const pessoasDisponiveis = pessoas.filter(p => 
    p.ativo && (!pessoasEmUso.includes(p.id) || p.id === formData.idPessoa)
  );
  const veiculosDisponiveis = veiculos.filter(v => 
    !veiculosEmUso.includes(v.id) || v.id === formData.idVeiculo
  );

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const preencherHoraAtualInicial = () => {
    setFormData(prev => ({
      ...prev,
      dataHoraInicial: new Date().toISOString().slice(0, 16)
    }));
  };

  const preencherHoraAtualFinal = () => {
    setFormData(prev => ({
      ...prev,
      dataHoraFinal: new Date().toISOString().slice(0, 16)
    }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (formData.idPessoa === 0) {
      newErrors.idPessoa = "Pessoa é obrigatória";
    }

    if (formData.idVeiculo === 0) {
      newErrors.idVeiculo = "Veículo é obrigatório";
    }

    if (formData.kmInicial === "" || Number(formData.kmInicial) < 0) {
      newErrors.kmInicial = "KM inicial é obrigatório e deve ser um número positivo";
    }

    if (!formData.dataHoraInicial) {
      newErrors.dataHoraInicial = "Data e hora inicial são obrigatórias";
    }

    // Validação para finalização se estiver sendo editada
    if (deslocamento && formData.kmFinal) {
      if (Number(formData.kmFinal) <= Number(formData.kmInicial)) {
        newErrors.kmFinal = "KM final deve ser maior que o KM inicial";
      }
      if (!formData.dataHoraFinal) {
        newErrors.dataHoraFinal = "Data e hora final são obrigatórias quando KM final é informado";
      } else {
        // Validate final date/time is after initial
        const finalDateTime = new Date(formData.dataHoraFinal);
        const initialDateTime = new Date(formData.dataHoraInicial);
        
        if (finalDateTime <= initialDateTime) {
          newErrors.dataHoraFinal = "A data/hora final deve ser posterior ao início";
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      const dataToSend: any = {
        idPessoa: formData.idPessoa,
        idVeiculo: formData.idVeiculo,
        kmInicial: Number(formData.kmInicial),
        dataHoraInicial: new Date(formData.dataHoraInicial).toISOString(),
        observacoes: formData.observacoes,
      };

      // Se há dados de finalização, incluir
      if (formData.kmFinal && formData.dataHoraFinal) {
        dataToSend.kmFinal = Number(formData.kmFinal);
        dataToSend.dataHoraFinal = new Date(formData.dataHoraFinal).toISOString();
      }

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
                    {pessoasDisponiveis.length === 0 ? (
                      <SelectItem value="0" disabled>Nenhuma pessoa disponível</SelectItem>
                    ) : (
                      pessoasDisponiveis.map(pessoa => (
                        <SelectItem key={pessoa.id} value={pessoa.id.toString()}>
                          {pessoa.nome} - {pessoa.cpf}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {errors.idPessoa && <p className="text-sm text-red-500">❌ {errors.idPessoa}</p>}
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
                    {veiculosDisponiveis.length === 0 ? (
                      <SelectItem value="0" disabled>Nenhum veículo disponível</SelectItem>
                    ) : (
                      veiculosDisponiveis.map(veiculo => (
                        <SelectItem key={veiculo.id} value={veiculo.id.toString()}>
                          {veiculo.placa} - {veiculo.modelo} ({veiculo.marca})
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {errors.idVeiculo && <p className="text-sm text-red-500">❌ {errors.idVeiculo}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="kmInicial">KM Inicial *</Label>
                <Input
                  id="kmInicial"
                  type="number"
                  value={formData.kmInicial}
                  onChange={(e) => handleInputChange('kmInicial', e.target.value)}
                  min="0"
                  step="0.1"
                  placeholder="Digite o KM inicial"
                  className={errors.kmInicial ? "border-red-500" : ""}
                />
                {errors.kmInicial && <p className="text-sm text-red-500">❌ {errors.kmInicial}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="dataHoraInicial">Data e Hora Inicial *</Label>
                <div className="flex gap-2">
                  <Input
                    id="dataHoraInicial"
                    type="datetime-local"
                    value={formData.dataHoraInicial}
                    onChange={(e) => handleInputChange('dataHoraInicial', e.target.value)}
                    className={errors.dataHoraInicial ? "border-red-500" : ""}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={preencherHoraAtualInicial}
                    className="shrink-0"
                    title="Usar hora atual"
                  >
                    <Clock className="h-4 w-4" />
                  </Button>
                </div>
                {errors.dataHoraInicial && <p className="text-sm text-red-500">❌ {errors.dataHoraInicial}</p>}
                <p className="text-xs text-gray-500">
                  💡 A data/hora fica fixa após salvar - não muda automaticamente
                </p>
              </div>

              {deslocamento && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="kmFinal">KM Final</Label>
                    <Input
                      id="kmFinal"
                      type="number"
                      value={formData.kmFinal}
                      onChange={(e) => handleInputChange('kmFinal', e.target.value)}
                      min={Number(formData.kmInicial) + 1}
                      step="0.1"
                      placeholder="Digite o KM final"
                      className={errors.kmFinal ? "border-red-500" : ""}
                    />
                    {errors.kmFinal && <p className="text-sm text-red-500">❌ {errors.kmFinal}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dataHoraFinal">Data e Hora Final</Label>
                    <div className="flex gap-2">
                      <Input
                        id="dataHoraFinal"
                        type="datetime-local"
                        value={formData.dataHoraFinal}
                        onChange={(e) => handleInputChange('dataHoraFinal', e.target.value)}
                        className={errors.dataHoraFinal ? "border-red-500" : ""}
                        min={formData.dataHoraInicial}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={preencherHoraAtualFinal}
                        className="shrink-0"
                        title="Usar hora atual"
                      >
                        <Clock className="h-4 w-4" />
                      </Button>
                    </div>
                    {errors.dataHoraFinal && <p className="text-sm text-red-500">❌ {errors.dataHoraFinal}</p>}
                    <div className="text-xs text-gray-500 space-y-1">
                      <p>Início: {new Date(formData.dataHoraInicial).toLocaleString()}</p>
                      <p>💡 A data/hora fica fixa após salvar - não muda automaticamente</p>
                    </div>
                  </div>
                </>
              )}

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
