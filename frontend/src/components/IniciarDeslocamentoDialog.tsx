import { useState } from "react";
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
import { useQuery } from "@tanstack/react-query";
import { apiService } from "@/services/apiService";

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
    dataHoraInicial: new Date().toISOString().slice(0, 16),
    observacoes: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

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
      onIniciar(dataToSend);
    }
  };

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
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
              Iniciar Deslocamento
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default IniciarDeslocamentoDialog;