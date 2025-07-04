
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiService } from "@/services/apiService";
import { useToast } from "@/hooks/use-toast";

interface IniciarDeslocamentoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onIniciar: (data: any) => void;
}

const IniciarDeslocamentoDialog = ({ 
  open, 
  onOpenChange, 
  onIniciar 
}: IniciarDeslocamentoDialogProps) => {
  const [formData, setFormData] = useState({
    idVeiculo: 0,
    kmInicial: 0,
    dataHoraInicial: "",
    observacoes: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [selectedVehicleKm, setSelectedVehicleKm] = useState<number | null>(null);
  const [warnings, setWarnings] = useState<Record<string, string>>({});
  const { toast } = useToast();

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

  // Reset form when dialog opens - não usar hora atual automaticamente
  useEffect(() => {
    if (open) {
      setFormData({
        idVeiculo: 0,
        kmInicial: 0,
        dataHoraInicial: "", // Deixar vazio para o usuário preencher
        observacoes: "",
      });
      setErrors({});
      setWarnings({});
      setSelectedVehicleKm(null);
    }
  }, [open]);

  // Filter out people and vehicles already in active displacements
  const deslocamentosAtivos = deslocamentos.filter(d => !d.dataHoraFinal);
  const pessoasEmUso = deslocamentosAtivos.map(d => d.idPessoa);
  const veiculosEmUso = deslocamentosAtivos.map(d => d.idVeiculo);

  const pessoasDisponiveis = pessoas.filter(p => p.ativo && !pessoasEmUso.includes(p.id));
  const veiculosDisponiveis = veiculos.filter(v => !veiculosEmUso.includes(v.id));

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear errors and warnings for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
    if (warnings[field]) {
      setWarnings(prev => ({ ...prev, [field]: '' }));
    }

    // When vehicle changes, get its current KM for validation
    if (field === 'idVeiculo' && value !== 0) {
      const veiculo = veiculos.find(v => v.id === value);
      if (veiculo) {
        // Get the latest KM from the most recent displacement for this vehicle
        const veiculoDeslocamentos = deslocamentos
          .filter(d => d.idVeiculo === value && d.kmFinal)
          .sort((a, b) => new Date(b.dataHoraFinal || b.dataHoraInicial).getTime() - new Date(a.dataHoraFinal || a.dataHoraInicial).getTime());
        
        const ultimoKm = veiculoDeslocamentos.length > 0 ? veiculoDeslocamentos[0].kmFinal : veiculo.KM;
        setSelectedVehicleKm(ultimoKm || veiculo.KM || 0);
        
        // Auto-preencher o KM inicial com o KM atual do veículo
        setFormData(prev => ({ ...prev, kmInicial: ultimoKm || veiculo.KM || 0 }));
      }
    }

    // Real-time KM validation
    if (field === 'kmInicial' && selectedVehicleKm !== null) {
      const km = Number(value);
      if (km < selectedVehicleKm) {
        setWarnings(prev => ({ 
          ...prev, 
          kmInicial: `⚠️ KM inicial deve ser maior or igual ao KM atual do veículo (${selectedVehicleKm})` 
        }));
      }
    }

    // Real-time date validation
    if (field === 'dataHoraInicial' && value) {
      const selectedDate = new Date(value);
      const now = new Date();
      
      if (selectedDate > now) {
        setWarnings(prev => ({ 
          ...prev, 
          dataHoraInicial: "⚠️ Data/hora inicial está no futuro" 
        }));
      }
    }
  };

  // Função para preencher apenas a hora atual, mantendo a data selecionada ou usando hoje
  const preencherHoraAtual = () => {
    const now = new Date();
    let currentDate = now.toISOString().split('T')[0]; // Data de hoje por padrão
    
    // Se já há uma data selecionada, manter ela
    if (formData.dataHoraInicial) {
      currentDate = formData.dataHoraInicial.split('T')[0];
    }
    
    const currentTime = now.toTimeString().slice(0, 5);
    const newDateTime = `${currentDate}T${currentTime}`;
    handleInputChange('dataHoraInicial', newDateTime);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (formData.idVeiculo === 0) {
      newErrors.idVeiculo = "❌ Veículo é obrigatório";
    }

    if (formData.kmInicial < 0) {
      newErrors.kmInicial = "❌ KM inicial deve ser um número positivo";
    }

    // Validate KM against vehicle's current KM
    if (selectedVehicleKm !== null && formData.kmInicial < selectedVehicleKm) {
      newErrors.kmInicial = `❌ KM inicial deve ser maior ou igual ao KM atual do veículo (${selectedVehicleKm})`;
    }

    if (!formData.dataHoraInicial) {
      newErrors.dataHoraInicial = "❌ Data e hora inicial são obrigatórias";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      try {
        const dataToSend = {
          ...formData,
          dataHoraInicial: new Date(formData.dataHoraInicial).toISOString(), // Usar exatamente a data/hora inserida
        };
        await onIniciar(dataToSend);
        onOpenChange(false);
      } catch (error) {
        console.error("Erro ao iniciar deslocamento:", error);
        
        // Handle specific error messages
        if (error instanceof Error) {
          if (error.message.includes("já possui um deslocamento em andamento")) {
            if (error.message.includes("veículo")) {
              setErrors(prev => ({ 
                ...prev, 
                idVeiculo: "❌ Este veículo já está em uso em outro deslocamento" 
              }));
            }
          } else {
            toast({
              title: "Erro",
              description: error.message,
              variant: "destructive"
            });
          }
        }
      }
    }
  };

  const isFormValid = Object.keys(errors).length === 0 && formData.idVeiculo !== 0 && 
                     formData.kmInicial >= 0 && formData.dataHoraInicial;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Iniciar Novo Deslocamento</DialogTitle>
          <DialogDescription>
            Preencha os dados para iniciar um novo deslocamento
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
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
            {errors.idVeiculo && <p className="text-sm text-red-500">{errors.idVeiculo}</p>}
            {veiculosDisponiveis.length === 0 && (
              <p className="text-sm text-yellow-600">⚠️ Todos os veículos estão em deslocamento ativo</p>
            )}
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
              className={errors.kmInicial || warnings.kmInicial ? "border-red-500" : ""}
            />
            {selectedVehicleKm !== null && (
              <div className="text-xs text-gray-600 bg-blue-50 p-2 rounded">
                <p><strong>KM atual do veículo: {selectedVehicleKm}</strong></p>
                <p>💡 Use este valor como KM inicial ou um valor maior</p>
              </div>
            )}
            {errors.kmInicial && <p className="text-sm text-red-500">{errors.kmInicial}</p>}
            {warnings.kmInicial && <p className="text-sm text-yellow-600">{warnings.kmInicial}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="dataHoraInicial">Data e Hora Inicial *</Label>
            <div className="flex space-x-2">
              <Input
                id="dataHoraInicial"
                type="datetime-local"
                value={formData.dataHoraInicial}
                onChange={(e) => handleInputChange('dataHoraInicial', e.target.value)}
                className={`flex-1 ${errors.dataHoraInicial || warnings.dataHoraInicial ? "border-red-500" : ""}`}
              />
              <Button
                type="button"
                variant="outline"
                onClick={preencherHoraAtual}
                className="shrink-0"
                title="Usar hora atual"
              >
                <Clock className="h-4 w-4" />
              </Button>
            </div>
            {errors.dataHoraInicial && <p className="text-sm text-red-500">{errors.dataHoraInicial}</p>}
            {warnings.dataHoraInicial && <p className="text-sm text-yellow-600">{warnings.dataHoraInicial}</p>}
            <p className="text-xs text-gray-500">
              💡 Insira a data e hora exatas do início - elas não mudarão automaticamente após salvar
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="observacoes">Observações</Label>
            <Textarea
              id="observacoes"
              value={formData.observacoes}
              onChange={(e) => handleInputChange('observacoes', e.target.value)}
              placeholder="Observações sobre o deslocamento..."
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!isFormValid} className="bg-blue-600 hover:bg-blue-700">
              Iniciar Deslocamento
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default IniciarDeslocamentoDialog;
