
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { User } from "@/types";
import { apiService } from "@/services/apiService";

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
  "A",
  "B", 
  "C",
  "D",
  "E",
  "AB",
  "AC",
  "AD",
  "AE"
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
    ativo: pessoa?.ativo !== undefined ? pessoa.ativo : true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isValidating, setIsValidating] = useState(false);

  const validateCPF = (cpf: string) => {
    const cleanCPF = cpf.replace(/[^\d]/g, '');
    if (cleanCPF.length !== 11) return false;
    
    if (/^(\d)\1{10}$/.test(cleanCPF)) return false;
    
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(cleanCPF.charAt(i)) * (10 - i);
    }
    let remainder = 11 - (sum % 11);
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cleanCPF.charAt(9))) return false;
    
    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(cleanCPF.charAt(i)) * (11 - i);
    }
    remainder = 11 - (sum % 11);
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cleanCPF.charAt(10))) return false;
    
    return true;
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
      .replace(/(\d{4})(\d)/, '$1-$2')
      .replace(/(\d{4})-(\d)(\d{4})/, '$1$2-$3')
      .replace(/(-\d{4})\d+?$/, '$1');
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const checkUniqueData = async (field: string, value: string) => {
    if (!value) return true;
    
    try {
      setIsValidating(true);
      
      if (field === 'cpf') {
        const cleanCPF = value.replace(/[^\d]/g, '');
        if (pessoa && pessoa.cpf.replace(/[^\d]/g, '') === cleanCPF) {
          return true; // É a mesma pessoa sendo editada
        }
        
        const existingPerson = await apiService.buscarPessoa('cpf', cleanCPF);
        return !existingPerson;
      }
      
      if (field === 'email') {
        if (pessoa && pessoa.email === value) {
          return true; // É a mesma pessoa sendo editada
        }
        
        const existingPerson = await apiService.buscarPessoa('email', value);
        return !existingPerson;
      }
      
      return true;
    } catch (error) {
      console.error('Erro ao validar dados únicos:', error);
      return true; // Em caso de erro na validação, permite continuar
    } finally {
      setIsValidating(false);
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    let formattedValue = value;
    
    if (field === 'cpf' && typeof value === 'string') {
      formattedValue = formatCPF(value);
    } else if (field === 'telefone' && typeof value === 'string') {
      formattedValue = formatPhone(value);
    }

    setFormData(prev => ({ ...prev, [field]: formattedValue }));
    
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = async () => {
    const newErrors: Record<string, string> = {};

    if (!formData.nome || formData.nome.length < 2) {
      newErrors.nome = "Nome deve ter pelo menos 2 caracteres";
    }

    if (!validateCPF(formData.cpf)) {
      newErrors.cpf = "CPF inválido";
    } else {
      const isCPFUnique = await checkUniqueData('cpf', formData.cpf);
      if (!isCPFUnique) {
        newErrors.cpf = "CPF já cadastrado no sistema";
      }
    }

    if (!formData.telefone || formData.telefone.length < 10) {
      newErrors.telefone = "Telefone deve ter pelo menos 10 dígitos";
    }

    if (!formData.tipoPessoa) {
      newErrors.tipoPessoa = "Tipo de pessoa é obrigatório";
    }

    if (!formData.categoriaCnh) {
      newErrors.categoriaCnh = "Categoria da CNH é obrigatória";
    }

    if (formData.email && !validateEmail(formData.email)) {
      newErrors.email = "Email inválido";
    } else if (formData.email) {
      const isEmailUnique = await checkUniqueData('email', formData.email);
      if (!isEmailUnique) {
        newErrors.email = "Email já cadastrado no sistema";
      }
    }

    if (!pessoa && formData.email && !formData.senha) {
      newErrors.senha = "Senha é obrigatória quando email é informado";
    }

    if (formData.senha && formData.senha.length < 6) {
      newErrors.senha = "Senha deve ter pelo menos 6 caracteres";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const isValid = await validateForm();
    if (isValid) {
      const submitData = { ...formData };
      if (!submitData.senha) {
        delete submitData.senha;
      }
      onSave(submitData);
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
                <Label htmlFor="nome">Nome Completo *</Label>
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
                  placeholder="(00) 00000-0000"
                  maxLength={15}
                  className={errors.telefone ? "border-red-500" : ""}
                />
                {errors.telefone && <p className="text-sm text-red-500">{errors.telefone}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="tipoPessoa">Tipo de Pessoa *</Label>
                <Select value={formData.tipoPessoa} onValueChange={(value) => handleInputChange('tipoPessoa', value)}>
                  <SelectTrigger className={errors.tipoPessoa ? "border-red-500" : ""}>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    {tiposPessoa.map(tipo => (
                      <SelectItem key={tipo} value={tipo} className="capitalize">{tipo}</SelectItem>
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

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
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
                <Label htmlFor="senha">
                  {pessoa ? "Nova Senha (opcional)" : "Senha"}
                </Label>
                <Input
                  id="senha"
                  type="password"
                  value={formData.senha}
                  onChange={(e) => handleInputChange('senha', e.target.value)}
                  className={errors.senha ? "border-red-500" : ""}
                />
                {errors.senha && <p className="text-sm text-red-500">{errors.senha}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="ativo">Status</Label>
                <Select 
                  value={formData.ativo.toString()} 
                  onValueChange={(value) => handleInputChange('ativo', value === 'true')}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Ativo</SelectItem>
                    <SelectItem value="false">Inativo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button 
                type="submit" 
                className="bg-blue-600 hover:bg-blue-700"
                disabled={isValidating}
              >
                {isValidating ? "Validando..." : (pessoa ? "Atualizar" : "Cadastrar")}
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
