import { useState } from "react";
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
  const [observacoes, setObservacoes] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!kmFinal || Number(kmFinal) <= deslocamento.kmInicial) {
      alert("KM final deve ser maior que o KM inicial");
      return;
    }

    setLoading(true);
    try {
      await onFinalizar(deslocamento.id, {
        kmFinal: Number(kmFinal),
        dataHoraFinal: new Date().toISOString(),
        observacoes,
      });
      onOpenChange(false);
      setKmFinal("");
      setObservacoes("");
    } catch (error) {
      console.error("Erro ao finalizar:", error);
    } finally {
      setLoading(false);
    }
  };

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
            <Label htmlFor="kmFinal">KM Final</Label>
            <Input
              id="kmFinal"
              type="number"
              value={kmFinal}
              onChange={(e) => setKmFinal(e.target.value)}
              min={deslocamento.kmInicial + 1}
              required
            />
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
            <Button type="submit" disabled={loading}>
              {loading ? "Finalizando..." : "Finalizar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
