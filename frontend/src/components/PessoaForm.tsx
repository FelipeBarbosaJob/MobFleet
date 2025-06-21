
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { User } from "@/types";

interface PessoaFormProps {
  pessoa?: User | null;
  onSave: (pessoa: Omit<User, 'id'>) => void;
  onCancel: () => void;
}

const tiposPessoa = [
  "motorista",
  "funcionário",
  "supervisor",
  "gerente",
  "administrador"
];

const categoriasCnh = [
  "A", "B", "C", "D", "E", "AB", "AC", "AD", "AE"
];

export function PessoaForm({ pessoa, onSave, onCancel }: PessoaFormProps) {
  const [formData, setFormData] = useState({
    nome: pessoa?.nome || "",
    cpf: pessoa?.cpf || "",
    telefone: pessoa?.telefone || "",
    tipoPessoa: pessoa?.tipoPessoa || "",
    categoriaCnh: pessoa?.categoriaCnh || "",
    email: pessoa?.email || "",
    senha: "",
    ativo: pessoa?.ativo ?? true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateCPF = (cpf: string) => {
    const cleanCPF = cpf.replace(/\D/g, '');
    return cleanCPF.length === 11;
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const formatCPF = (value: string) => {
    const cleanValue = value.replace(/\D/g, '');
    return cleanValue
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2')
      .replace(/(-\d{2})\d+?$/, '$1');
  };

  const formatPhone = (value: string) => {
    const cleanValue = value.replace(/\D/g, '');
    return cleanValue
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4,5})(\d{4})$/, '$1-$2');
  };

  const handleInputChange = (field: string, value: string) => {
    let formattedValue = value;
    
    if (field === 'cpf') {
      formattedValue = formatCPF(value);
    } else if (field === 'telefone') {
      formattedValue = formatPhone(value);
    }

    setFormData(prev => ({ ...prev, [field]: formattedValue }));
    
    // Limpar erro quando o usuário começar a digitar
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.nome || formData.nome.length < 3) {
      newErrors.nome = "Nome deve ter pelo menos 3 caracteres";
    }
    if (!/^[a-zA-ZÀ-ÿ\s]+$/.test(formData.nome)) {
      newErrors.nome = "Nome não pode conter números";
    }

    if (!validateCPF(formData.cpf)) {
      newErrors.cpf = "CPF inválido";
    }

    if (!formData.telefone || formData.telefone.length < 14) {
      newErrors.telefone = "Telefone inválido";
    }

    if (!formData.tipoPessoa) {
      newErrors.tipoPessoa = "Tipo de pessoa é obrigatório";
    }

    if (!formData.categoriaCnh) {
      newErrors.categoriaCnh = "Categoria CNH é obrigatória";
    }

    if (!validateEmail(formData.email)) {
      newErrors.email = "Email inválido";
    }

    // Validação de senha: obrigatória para criação, opcional para edição
    if (!pessoa && (!formData.senha || formData.senha.length < 6)) {
      newErrors.senha = "Senha deve ter pelo menos 6 caracteres";
    } else if (pessoa && formData.senha && formData.senha.length < 6) {
      newErrors.senha = "Senha deve ter pelo menos 6 caracteres";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      const payload: any = {
        nome: formData.nome,
        cpf: formData.cpf,
        telefone: formData.telefone,
        tipoPessoa: formData.tipoPessoa,
        categoriaCnh: formData.categoriaCnh,
        email: formData.email,
        ativo: formData.ativo,
      };

      if (formData.senha) {
        payload.senha = formData.senha;
      }

      onSave(payload);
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
            {pessoa ? "Editar Pessoa" : "Cadastrar Pessoa"}
          </h1>
          <p className="text-gray-600 mt-2">
            {pessoa ? "Atualize os dados da pessoa" : "Preencha todos os campos obrigatórios"}
          </p>
        </div>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Dados Pessoais</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome *</Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) => handleInputChange('nome', e.target.value)}
                  className={errors.nome ? "border-red-500" : ""}
                />
                {errors.nome && <p className="text-sm text-red-500">{errors.nome}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="cpf">CPF *</Label>
                <Input
                  id="cpf"
                  value={formData.cpf}
                  onChange={(e) => handleInputChange('cpf', e.target.value)}
                  placeholder="000.000.000-00"
                  maxLength={14}
                  className={errors.cpf ? "border-red-500" : ""}
                />
                {errors.cpf && <p className="text-sm text-red-500">{errors.cpf}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="telefone">Telefone *</Label>
                <Input
                  id="telefone"
                  value={formData.telefone}
                  onChange={(e) => handleInputChange('telefone', e.target.value)}
                  placeholder="(11) 91234-5678"
                  maxLength={15}
                  className={errors.telefone ? "border-red-500" : ""}
                />
                {errors.telefone && <p className="text-sm text-red-500">{errors.telefone}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className={errors.email ? "border-red-500" : ""}
                />
                {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="tipoPessoa">Tipo de Pessoa *</Label>
                <Select value={formData.tipoPessoa} onValueChange={(value) => handleInputChange('tipoPessoa', value)}>
                  <SelectTrigger className={errors.tipoPessoa ? "border-red-500" : ""}>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    {tiposPessoa.map(tipo => (
                      <SelectItem key={tipo} value={tipo}>{tipo}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.tipoPessoa && <p className="text-sm text-red-500">{errors.tipoPessoa}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="categoriaCnh">Categoria CNH *</Label>
                <Select value={formData.categoriaCnh} onValueChange={(value) => handleInputChange('categoriaCnh', value)}>
                  <SelectTrigger className={errors.categoriaCnh ? "border-red-500" : ""}>
                    <SelectValue placeholder="Selecione a categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    {categoriasCnh.map(categoria => (
                      <SelectItem key={categoria} value={categoria}>{categoria}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.categoriaCnh && <p className="text-sm text-red-500">{errors.categoriaCnh}</p>}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="senha">
                  {pessoa ? "Nova Senha (deixe em branco para manter a atual)" : "Senha *"}
                </Label>
                <Input
                  id="senha"
                  type="password"
                  value={formData.senha}
                  onChange={(e) => handleInputChange('senha', e.target.value)}
                  className={errors.senha ? "border-red-500" : ""}
                  placeholder={pessoa ? "Digite uma nova senha ou deixe em branco" : "Digite a senha"}
                />
                {errors.senha && <p className="text-sm text-red-500">{errors.senha}</p>}
              </div>

              <div className="flex items-center space-x-2 md:col-span-2">
                <Checkbox
                  id="ativo"
                  checked={formData.ativo}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, ativo: !!checked }))}
                />
                <Label htmlFor="ativo">Pessoa ativa</Label>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {pessoa ? "Atualizar" : "Cadastrar"}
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
