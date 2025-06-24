
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Deslocamento } from "@/types";
import { useToast } from "@/hooks/use-toast";

interface FinalizarDeslocamentoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  deslocamento: Deslocamento;
  onFinalizar: (id: number, data: any) => Promise<void>;
}

export const FinalizarDeslocamentoDialog = ({
  open,
  onOpenChange,
  deslocamento,
  onFinalizar,
}: FinalizarDeslocamentoDialogProps) => {
  const [kmFinal, setKmFinal] = useState("");
  const [dataHoraFinal, setDataHoraFinal] = useState(
    new Date().toISOString().slice(0, 16)
  );
  const [observacoes, setObservacoes] = useState("");
  const [loading, setLoading] = useState(false);
  const [showKmWarning, setShowKmWarning] = useState(false);
  const [showDateWarning, setShowDateWarning] = useState(false);
  const [kmError, setKmError] = useState("");
  const [dateError, setDateError] = useState("");
  const { toast } = useToast();

  // Reset form when dialog opens
  useEffect(() => {
    if (open) {
      setKmFinal("");
      setDataHoraFinal(new Date().toISOString().slice(0, 16));
      setObservacoes("");
      setShowKmWarning(false);
      setShowDateWarning(false);
      setKmError("");
      setDateError("");
    }
  }, [open]);

  const handleKmChange = (value: string) => {
    setKmFinal(value);
    setKmError("");
    
    if (value && Number(value) <= deslocamento.kmInicial) {
      setShowKmWarning(true);
      setKmError(`KM final deve ser maior que o KM inicial (${deslocamento.kmInicial})`);
    } else {
      setShowKmWarning(false);
      setKmError("");
    }
  };

  const handleDateTimeChange = (value: string) => {
    setDataHoraFinal(value);
    setDateError("");
    
    if (value) {
      const finalDateTime = new Date(value);
      const initialDateTime = new Date(deslocamento.dataHoraInicial);
      
      if (finalDateTime <= initialDateTime) {
        setShowDateWarning(true);
        setDateError("A data/hora final deve ser posterior ao início");
      } else {
        setShowDateWarning(false);
        setDateError("");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate KM
    if (!kmFinal || Number(kmFinal) <= deslocamento.kmInicial) {
      setKmError(`KM final deve ser maior que o KM inicial (${deslocamento.kmInicial})`);
      setShowKmWarning(true);
      return;
    }

    // Validate date/time
    if (!dataHoraFinal) {
      setDateError("Data e hora final são obrigatórias");
      return;
    }

    const finalDateTime = new Date(dataHoraFinal);
    const initialDateTime = new Date(deslocamento.dataHoraInicial);
    
    if (finalDateTime <= initialDateTime) {
      setDateError("A data/hora final deve ser posterior ao início");
      setShowDateWarning(true);
      return;
    }

    setLoading(true);
    try {
      await onFinalizar(deslocamento.id, {
        kmFinal: Number(kmFinal),
        dataHoraFinal: new Date(dataHoraFinal).toISOString(),
        observacoes,
      });
      
      // Reset form and close dialog
      setKmFinal("");
      setDataHoraFinal(new Date().toISOString().slice(0, 16));
      setObservacoes("");
      setShowKmWarning(false);
      setShowDateWarning(false);
      setKmError("");
      setDateError("");
      onOpenChange(false);
      
      toast({
        title: "Deslocamento finalizado",
        description: "O deslocamento foi finalizado com sucesso.",
      });
    } catch (error) {
      console.error("Erro ao finalizar:", error);
      toast({
        title: "Erro",
        description: "Erro ao finalizar deslocamento. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Função para atualizar apenas a hora para a atual, mantendo a data
  const updateToCurrentTime = () => {
    const now = new Date();
    const currentDate = dataHoraFinal.split('T')[0];
    const currentTime = now.toTimeString().slice(0, 5);
    const newDateTime = `${currentDate}T${currentTime}`;
    setDataHoraFinal(newDateTime);
    handleDateTimeChange(newDateTime);
  };

  const isFormValid = !showKmWarning && !showDateWarning && kmFinal && dataHoraFinal && !kmError && !dateError;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Finalizar Deslocamento</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>KM Inicial: {deslocamento.kmInicial}</Label>
          </div>
          <div>
            <Label htmlFor="kmFinal">KM Final *</Label>
            <Input
              id="kmFinal"
              type="number"
              value={kmFinal}
              onChange={(e) => handleKmChange(e.target.value)}
              min={deslocamento.kmInicial + 1}
              step="0.1"
              required
              className={showKmWarning || kmError ? "border-red-500" : ""}
            />
            {(showKmWarning || kmError) && (
              <p className="text-sm text-red-600 mt-1">
                ❌ {kmError || `KM final deve ser maior que o KM inicial (${deslocamento.kmInicial})`}
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="dataHoraFinal">Data e Hora Final *</Label>
            <div className="flex space-x-2">
              <Input
                id="dataHoraFinal"
                type="datetime-local"
                value={dataHoraFinal}
                onChange={(e) => handleDateTimeChange(e.target.value)}
                required
                className={`flex-1 ${showDateWarning || dateError ? "border-red-500" : ""}`}
                min={new Date(deslocamento.dataHoraInicial).toISOString().slice(0, 16)}
              />
              <Button
                type="button"
                variant="outline"
                onClick={updateToCurrentTime}
                className="px-3"
                title="Atualizar para hora atual"
              >
                🕒
              </Button>
            </div>
            {(showDateWarning || dateError) && (
              <p className="text-sm text-red-600 mt-1">
                ❌ {dateError || "A data/hora final deve ser posterior ao início"}
              </p>
            )}
            <p className="text-xs text-gray-500 mt-1">
              Início: {new Date(deslocamento.dataHoraInicial).toLocaleString()}
            </p>
          </div>
          <div>
            <Label htmlFor="observacoes">Observações</Label>
            <Textarea
              id="observacoes"
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Observações sobre o deslocamento..."
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading || !isFormValid}>
              {loading ? "Finalizando..." : "Finalizar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
