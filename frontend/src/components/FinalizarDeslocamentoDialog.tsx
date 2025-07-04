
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
import { Clock } from "lucide-react";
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
  const [dataHoraFinal, setDataHoraFinal] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [loading, setLoading] = useState(false);
  const [kmError, setKmError] = useState("");
  const [dateError, setDateError] = useState("");
  const { toast } = useToast();

  // Reset form when dialog opens - não usar hora atual automaticamente
  useEffect(() => {
    if (open) {
      setKmFinal("");
      setDataHoraFinal(""); // Deixar vazio para o usuário preencher
      setObservacoes("");
      setKmError("");
      setDateError("");
    }
  }, [open]);

  const handleKmChange = (value: string) => {
    setKmFinal(value);
    setKmError("");
    
    if (value && Number(value) <= deslocamento.kmInicial) {
      setKmError(`KM final deve ser maior que o KM inicial (${deslocamento.kmInicial})`);
    }
  };

  const handleDateTimeChange = (value: string) => {
    setDataHoraFinal(value);
    setDateError("");
    
    if (value) {
      const finalDateTime = new Date(value);
      const initialDateTime = new Date(deslocamento.dataHoraInicial);
      
      if (finalDateTime <= initialDateTime) {
        setDateError("A data/hora final deve ser posterior ao início");
      }
    }
  };

  // Função para preencher apenas a hora atual, mantendo a data selecionada ou usando hoje
  const preencherHoraAtual = () => {
    const now = new Date();
    let currentDate = now.toISOString().split('T')[0]; // Data de hoje por padrão
    
    // Se já há uma data selecionada, manter ela
    if (dataHoraFinal) {
      currentDate = dataHoraFinal.split('T')[0];
    }
    
    const currentTime = now.toTimeString().slice(0, 5);
    const newDateTime = `${currentDate}T${currentTime}`;
    setDataHoraFinal(newDateTime);
    handleDateTimeChange(newDateTime);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate KM
    if (!kmFinal || Number(kmFinal) <= deslocamento.kmInicial) {
      setKmError(`KM final deve ser maior que o KM inicial (${deslocamento.kmInicial})`);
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
      return;
    }

    setLoading(true);
    try {
      await onFinalizar(deslocamento.id, {
        kmFinal: Number(kmFinal),
        dataHoraFinal: finalDateTime.toISOString(), // Usar exatamente a data/hora inserida pelo usuário
        observacoes,
      });
      
      // Reset form and close dialog
      setKmFinal("");
      setDataHoraFinal("");
      setObservacoes("");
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

  const isFormValid = kmFinal && dataHoraFinal && !kmError && !dateError && 
                    Number(kmFinal) > deslocamento.kmInicial;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Finalizar Deslocamento</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>KM Inicial: {deslocamento.kmInicial}</Label>
            <p className="text-xs text-gray-500 mt-1">
              💡 O KM final deve ser maior que {deslocamento.kmInicial}
            </p>
          </div>
          
          <div>
            <Label htmlFor="kmFinal">KM Final *</Label>
            <Input
              id="kmFinal"
              type="number"
              value={kmFinal}
              onChange={(e) => handleKmChange(e.target.value)}
              min={deslocamento.kmInicial + 0.1}
              step="0.1"
              required
              placeholder={`Digite um valor maior que ${deslocamento.kmInicial}`}
              className={kmError ? "border-red-500" : ""}
            />
            {kmError && (
              <p className="text-sm text-red-600 mt-1">❌ {kmError}</p>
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
                className={`flex-1 ${dateError ? "border-red-500" : ""}`}
                min={new Date(deslocamento.dataHoraInicial).toISOString().slice(0, 16)}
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
            {dateError && (
              <p className="text-sm text-red-600 mt-1">❌ {dateError}</p>
            )}
            <div className="text-xs text-gray-500 mt-1 space-y-1">
              <p>Início: {new Date(deslocamento.dataHoraInicial).toLocaleString()}</p>
              <p>💡 Insira a data e hora exatas da finalização - elas não mudarão automaticamente</p>
            </div>
          </div>
          
          <div>
            <Label htmlFor="observacoes">Observações</Label>
            <Textarea
              id="observacoes"
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Observações sobre o deslocamento..."
              rows={3}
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
