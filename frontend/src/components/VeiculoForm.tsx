import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { Veiculo } from "@/types";

interface VeiculoFormProps {
  veiculo?: Veiculo | null;
  onSave: (veiculo: Omit<Veiculo, 'id'>) => void;
  onCancel: () => void;
}

const tiposVeiculo = [
  "carro",
  "moto",
  "caminhão",
  "van",
  "ônibus",
  "utilitário"
];

const tiposCombustivel = [
  "gasolina",
  "álcool",
  "diesel",
  "flex",
  "elétrico",
  "híbrido"
];

const coresVeiculo = [
  "branco",
  "preto",
  "prata",
  "cinza",
  "azul",
  "vermelho",
  "verde",
  "amarelo",
  "marrom",
  "bege",
  "roxo",
  "laranja"
];

export function VeiculoForm({ veiculo, onSave, onCancel }: VeiculoFormProps) {
  const [formData, setFormData] = useState({
    placa: veiculo?.placa || "",
    modelo: veiculo?.modelo || "",
    marca: veiculo?.marca || "",
    tipo: veiculo?.tipo || "",
    combustivel: veiculo?.combustivel || "",
    cor: veiculo?.cor || "",
    ano: veiculo?.ano || new Date().getFullYear(),
    KM: veiculo?.KM || 0,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validatePlaca = (placa: string) => {
    const placaRegex = /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$|^[A-Z]{3}-[0-9]{4}$/;
    return placaRegex.test(placa.toUpperCase());
  };

  const formatPlaca = (value: string) => {
    return value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  };

  const handleInputChange = (field: string, value: string | number) => {
    let formattedValue = value;

    if (field === 'placa' && typeof value === 'string') {
      formattedValue = formatPlaca(value);
    }

    setFormData(prev => ({ ...prev, [field]: formattedValue }));

    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    const currentYear = new Date().getFullYear();

    if (!validatePlaca(formData.placa)) {
      newErrors.placa = "Placa inválida (ex: ABC1D23 ou ABC-1234)";
    }

    if (!formData.modelo || formData.modelo.length < 2) {
      newErrors.modelo = "Modelo deve ter pelo menos 2 caracteres";
    }

    if (!formData.marca || formData.marca.length < 2) {
      newErrors.marca = "Marca deve ter pelo menos 2 caracteres";
    }

    if (!formData.tipo) {
      newErrors.tipo = "Tipo de veículo é obrigatório";
    }

    if (!formData.combustivel) {
      newErrors.combustivel = "Tipo de combustível é obrigatório";
    }

    if (!formData.cor) {
      newErrors.cor = "Cor é obrigatória";
    }

    if (formData.ano < 1900 || formData.ano > currentYear) {
      newErrors.ano = `Ano deve estar entre 1900 e ${currentYear}`;
    }

    if (formData.KM < 0) {
      newErrors.KM = "KM deve ser um número positivo";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      const { KM, ...rest } = formData;
      onSave({ ...rest, KM });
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
            {veiculo ? "Editar Veículo" : "Cadastrar Veículo"}
          </h1>
          <p className="text-gray-600 mt-2">
            {veiculo ? "Atualize os dados do veículo" : "Preencha todos os campos obrigatórios"}
          </p>
        </div>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Dados do Veículo</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="placa">Placa *</Label>
                <Input
                  id="placa"
                  value={formData.placa}
                  onChange={(e) => handleInputChange('placa', e.target.value)}
                  placeholder="ABC1D23"
                  maxLength={7}
                  className={errors.placa ? "border-red-500" : ""}
                />
                {errors.placa && <p className="text-sm text-red-500">{errors.placa}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="modelo">Modelo *</Label>
                <Input
                  id="modelo"
                  value={formData.modelo}
                  onChange={(e) => handleInputChange('modelo', e.target.value)}
                  className={errors.modelo ? "border-red-500" : ""}
                />
                {errors.modelo && <p className="text-sm text-red-500">{errors.modelo}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="marca">Marca *</Label>
                <Input
                  id="marca"
                  value={formData.marca}
                  onChange={(e) => handleInputChange('marca', e.target.value)}
                  className={errors.marca ? "border-red-500" : ""}
                />
                {errors.marca && <p className="text-sm text-red-500">{errors.marca}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="tipo">Tipo *</Label>
                <Select value={formData.tipo} onValueChange={(value) => handleInputChange('tipo', value)}>
                  <SelectTrigger className={errors.tipo ? "border-red-500" : ""}>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    {tiposVeiculo.map(tipo => (
                      <SelectItem key={tipo} value={tipo} className="capitalize">{tipo}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.tipo && <p className="text-sm text-red-500">{errors.tipo}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="combustivel">Combustível *</Label>
                <Select value={formData.combustivel} onValueChange={(value) => handleInputChange('combustivel', value)}>
                  <SelectTrigger className={errors.combustivel ? "border-red-500" : ""}>
                    <SelectValue placeholder="Selecione o combustível" />
                  </SelectTrigger>
                  <SelectContent>
                    {tiposCombustivel.map(combustivel => (
                      <SelectItem key={combustivel} value={combustivel} className="capitalize">{combustivel}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.combustivel && <p className="text-sm text-red-500">{errors.combustivel}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="cor">Cor *</Label>
                <Select value={formData.cor} onValueChange={(value) => handleInputChange('cor', value)}>
                  <SelectTrigger className={errors.cor ? "border-red-500" : ""}>
                    <SelectValue placeholder="Selecione a cor" />
                  </SelectTrigger>
                  <SelectContent>
                    {coresVeiculo.map(cor => (
                      <SelectItem key={cor} value={cor} className="capitalize">{cor}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.cor && <p className="text-sm text-red-500">{errors.cor}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="ano">Ano *</Label>
                <Input
                  id="ano"
                  type="number"
                  value={formData.ano}
                  onChange={(e) => handleInputChange('ano', parseInt(e.target.value) || 0)}
                  min={1900}
                  max={new Date().getFullYear()}
                  className={errors.ano ? "border-red-500" : ""}
                />
                {errors.ano && <p className="text-sm text-red-500">{errors.ano}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="km">Quilometragem (KM) *</Label>
                <Input
                  id="km"
                  type="number"
                  value={formData.KM}
                  onChange={(e) => handleInputChange('KM', parseFloat(e.target.value) || 0)}
                  min={0}
                  step={0.1}
                  className={errors.KM ? "border-red-500" : ""}
                  placeholder="Ex: 15000.5"
                />
                {errors.KM && <p className="text-sm text-red-500">{errors.KM}</p>}
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {veiculo ? "Atualizar" : "Cadastrar"}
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
