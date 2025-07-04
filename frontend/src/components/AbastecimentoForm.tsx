import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X, Calendar, Fuel } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { apiService } from "@/services/apiService";
import { Abastecimento, Veiculo } from "@/types";

const abastecimentoSchema = z
  .object({
    idVeiculo: z.number().min(1, "Selecione um veículo"),
    tipoCombustivel: z.string().min(1, "Selecione o tipo de combustível"),
    valorAbastecido: z.number(),
    quantidade: z.number(),
    dataAbastecimento: z.date({ required_error: "Data é obrigatória" }),
    observacoes: z.string().optional(),
  })
  .refine((data) => {
    const isEletrico = data.tipoCombustivel === 'energia';
    const valorOk = isEletrico ? data.valorAbastecido >= 0 : data.valorAbastecido >= 0.01;
    const quantidadeOk = isEletrico ? data.quantidade >= 0 : data.quantidade >= 0.01;
    return valorOk && quantidadeOk;
  }, {
    message: "Valor e quantidade devem ser maiores que zero, exceto para veículos elétricos",
    path: ['valorAbastecido'], // essa linha pode ser duplicada para quantidade se quiser
  });

type AbastecimentoFormData = z.infer<typeof abastecimentoSchema>;

interface AbastecimentoFormProps {
  abastecimento?: Abastecimento | null;
  isOpen: boolean;
  onClose: () => void;
}

const AbastecimentoForm = ({ abastecimento, isOpen, onClose }: AbastecimentoFormProps) => {
  const [selectedVeiculo, setSelectedVeiculo] = useState<Veiculo | null>(null);
  const [valorFormatado, setValorFormatado] = useState(
    abastecimento?.valorAbastecido.toString() || "0"
  );
  const [quantidadeFormatada, setQuantidadeFormatada] = useState(
    abastecimento?.quantidade.toString() || "0"
  );
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<AbastecimentoFormData>({
    resolver: zodResolver(abastecimentoSchema),
    defaultValues: {
      idVeiculo: abastecimento?.idVeiculo || 0,
      tipoCombustivel: abastecimento?.tipoCombustivel || "",
      valorAbastecido: abastecimento?.valorAbastecido || 0,
      quantidade: abastecimento?.quantidade || 0,
      dataAbastecimento: abastecimento?.dataAbastecimento ? new Date(abastecimento.dataAbastecimento) : new Date(),
      observacoes: abastecimento?.observacoes || "",
    },
  });

  // Query para buscar veículos
  const { data: veiculos = [] } = useQuery({
    queryKey: ['veiculos'],
    queryFn: apiService.getVeiculos,
  });

  // Mutation para criar/atualizar abastecimento
  const saveAbastecimentoMutation = useMutation({
    mutationFn: async (data: AbastecimentoFormData) => {
      const payload = {
        ...data,
        idVeiculo: data.idVeiculo,
        unidade: getUnidadeByCombustivel(data.tipoCombustivel),
      };

      if (abastecimento) {
        return apiService.updateAbastecimento(abastecimento.id, payload);
      } else {
        return apiService.createAbastecimento(payload as Required<typeof payload>);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['abastecimentos'] });
      toast({
        title: "Sucesso",
        description: `Abastecimento ${abastecimento ? 'atualizado' : 'criado'} com sucesso!`,
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || `Erro ao ${abastecimento ? 'atualizar' : 'criar'} abastecimento`,
        variant: "destructive",
      });
    },
  });

  const getCombustivelOptions = (combustivel: string) => {
    const combustivelNormalizado = combustivel
      ?.toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    if (['eletrico', 'elétrico', 'efetrico'].includes(combustivelNormalizado)) {
      return [{ value: 'energia', label: 'Energia Elétrica' }];
    }

    switch (combustivelNormalizado) {
      case 'flex':
      case 'combustao':
        return [
          { value: 'gasolina', label: 'Gasolina' },
          { value: 'alcool', label: 'Álcool' },
        ];
      case 'hibrido':
      case 'híbrido':
        return [
          { value: 'gasolina', label: 'Gasolina' },
          { value: 'alcool', label: 'Álcool' },
          { value: 'energia', label: 'Energia Elétrica' },
        ];
      default:
        return [
          { value: 'gasolina', label: 'Gasolina' },
          { value: 'alcool', label: 'Álcool' },
        ];
    }
  };

  const getUnidadeByCombustivel = (tipo: string) => {
    return tipo === 'energia' ? 'kWh' : 'L';
  };

  const handleVeiculoChange = (veiculoId: number) => {
    const veiculo = veiculos.find(v => v.id === veiculoId);
    setSelectedVeiculo(veiculo || null);
    form.setValue('idVeiculo', veiculoId);
    form.setValue('tipoCombustivel', '');
  };

  const onSubmit = (data: AbastecimentoFormData) => {
    saveAbastecimentoMutation.mutate(data);
  };

  if (!isOpen) return null;

  const combustivelOptions = selectedVeiculo ? getCombustivelOptions(selectedVeiculo.combustivel) : [];
  const unidade = form.watch('tipoCombustivel') ? getUnidadeByCombustivel(form.watch('tipoCombustivel')) : 'L';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Fuel className="h-5 w-5 text-blue-600" />
            {abastecimento ? 'Editar Abastecimento' : 'Novo Abastecimento'}
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="idVeiculo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Veículo *</FormLabel>
                    <FormControl>
                      <select
                        className="w-full p-2 border border-input rounded-md bg-background"
                        value={field.value || ''}
                        onChange={(e) => handleVeiculoChange(Number(e.target.value))}
                      >
                        <option value="">Selecione um veículo</option>
                        {veiculos.map((veiculo) => (
                          <option key={veiculo.id} value={veiculo.id}>
                            {veiculo.placa} - {veiculo.modelo} ({veiculo.marca})
                          </option>
                        ))}
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {selectedVeiculo && (
                <FormField
                  control={form.control}
                  name="tipoCombustivel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de Combustível *</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          value={field.value}
                          className="flex flex-wrap gap-4"
                        >
                          {combustivelOptions.map((option) => (
                            <div key={option.value} className="flex items-center space-x-2">
                              <RadioGroupItem value={option.value} id={option.value} />
                              <label htmlFor={option.value} className="text-sm font-medium">
                                {option.label}
                              </label>
                            </div>
                          ))}
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="valorAbastecido"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valor Abastecido (R$) *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0,00"
                          value={valorFormatado}
                          onFocus={(e) => {
                            if (e.target.value === "0") {
                              setValorFormatado("");
                              field.onChange(0);
                            }
                          }}
                          onChange={(e) => {
                            const rawValue = e.target.value;
                            const sanitizedValue = rawValue.replace(/^0+/, "") || "0";
                            setValorFormatado(sanitizedValue);
                            field.onChange(parseFloat(sanitizedValue) || 0);
                          }}
                          onBlur={() => {
                            if (valorFormatado === "" || valorFormatado === "0") {
                              setValorFormatado("0");
                              field.onChange(0);
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="quantidade"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantidade ({unidade}) *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0,00"
                          value={quantidadeFormatada}
                          onFocus={(e) => {
                            if (e.target.value === "0") {
                              setQuantidadeFormatada("");
                              field.onChange(0);
                            }
                          }}
                          onChange={(e) => {
                            const rawValue = e.target.value;
                            const sanitizedValue = rawValue.replace(/^0+/, "") || "0";
                            setQuantidadeFormatada(sanitizedValue);
                            field.onChange(parseFloat(sanitizedValue) || 0);
                          }}
                          onBlur={() => {
                            if (quantidadeFormatada === "" || quantidadeFormatada === "0") {
                              setQuantidadeFormatada("0");
                              field.onChange(0);
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="dataAbastecimento"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Data do Abastecimento *</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "dd/MM/yyyy")
                            ) : (
                              <span>Selecione uma data</span>
                            )}
                            <Calendar className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <CalendarComponent
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date > new Date()}
                          initialFocus
                          className={cn("p-3 pointer-events-auto")}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="observacoes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Observações</FormLabel>
                    <FormControl>
                      <textarea
                        className="w-full p-2 border border-input rounded-md bg-background min-h-[80px]"
                        placeholder="Observações sobre o abastecimento..."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancelar
                </Button>
                <Button 
                  type="submit" 
                  disabled={saveAbastecimentoMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {saveAbastecimentoMutation.isPending 
                    ? 'Salvando...' 
                    : abastecimento 
                      ? 'Atualizar' 
                      : 'Criar'
                  }
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AbastecimentoForm;