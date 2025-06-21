
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Deslocamento } from "@/types";

interface FinalizarDeslocamentoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  deslocamento: Deslocamento;
  onFinalizar: (data: any) => void;
}

export function FinalizarDeslocamentoDialog({ 
  open, 
  onOpenChange, 
  deslocamento, 
  onFinalizar 
}: FinalizarDeslocamentoDialogProps) {
  const [formData, setFormData] = useState({
    kmFinal: deslocamento.kmInicial,
    dataHoraFinal: new Date().toISOString().slice(0, 16),
    observacoes: deslocamento.observacoes || "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (formData.kmFinal < deslocamento.kmInicial) {
      newErrors.kmFinal = `KM final deve ser maior ou igual ao KM inicial (${deslocamento.kmInicial})`;
    }

    if (!formData.dataHoraFinal) {
      newErrors.dataHoraFinal = "Data e hora final são obrigatórias";
    } else {
      const dataFinal = new Date(formData.dataHoraFinal);
      const dataInicial = new Date(deslocamento.dataHoraInicial);
      
      if (dataFinal <= dataInicial) {
        newErrors.dataHoraFinal = "Data/hora final deve ser posterior à data/hora inicial";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      const dataToSend = {
        ...formData,
        dataHoraFinal: new Date(formData.dataHoraFinal).toISOString(),
      };
      onFinalizar(dataToSend);
    }
  };

  const kmPercorrido = formData.kmFinal - deslocamento.kmInicial;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Finalizar Deslocamento</DialogTitle>
          <DialogDescription>
            Complete os dados para finalizar o deslocamento #{deslocamento.id}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>KM Inicial</Label>
              <Input value={deslocamento.kmInicial} disabled />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="kmFinal">KM Final *</Label>
              <Input
                id="kmFinal"
                type="number"
                value={formData.kmFinal}
                onChange={(e) => handleInputChange('kmFinal', parseFloat(e.target.value) || 0)}
                min={deslocamento.kmInicial}
                step="0.1"
                className={errors.kmFinal ? "border-red-500" : ""}
              />
              {errors.kmFinal && <p className="text-sm text-red-500">{errors.kmFinal}</p>}
            </div>
          </div>

          {kmPercorrido >= 0 && (
            <div className="p-3 bg-blue-50 rounded-md">
              <p className="text-sm text-blue-700">
                <strong>KM percorrido:</strong> {kmPercorrido.toFixed(1)} km
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="dataHoraFinal">Data e Hora Final *</Label>
            <Input
              id="dataHoraFinal"
              type="datetime-local"
              value={formData.dataHoraFinal}
              onChange={(e) => handleInputChange('dataHoraFinal', e.target.value)}
              className={errors.dataHoraFinal ? "border-red-500" : ""}
            />
            {errors.dataHoraFinal && <p className="text-sm text-red-500">{errors.dataHoraFinal}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="observacoes">Observações Finais</Label>
            <Textarea
              id="observacoes"
              value={formData.observacoes}
              onChange={(e) => handleInputChange('observacoes', e.target.value)}
              placeholder="Observações sobre o término do deslocamento..."
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" className="bg-green-600 hover:bg-green-700">
              Finalizar Deslocamento
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
