
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, User } from "lucide-react";
import { apiService } from "@/services/apiService";
import { User as UserType } from "@/types";

interface PessoaSearchProps {
  onSelect: (pessoa: UserType) => void;
  placeholder?: string;
  className?: string;
  selectedId?: number;
}

export const PessoaSearch = ({ onSelect, placeholder = "Buscar pessoa...", className = "", selectedId }: PessoaSearchProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [pessoas, setPessoas] = useState<UserType[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPessoas();
  }, []);

  useEffect(() => {
    if (selectedId) {
      const selectedPessoa = pessoas.find(p => p.id === selectedId);
      if (selectedPessoa) {
        setSearchTerm(selectedPessoa.nome);
      }
    }
  }, [selectedId, pessoas]);

  const loadPessoas = async () => {
    try {
      setLoading(true);
      const data = await apiService.getPessoas();
      setPessoas(data.filter(p => p.ativo)); // Apenas pessoas ativas
    } catch (error) {
      console.error('Erro ao carregar pessoas:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPessoas = pessoas.filter(pessoa =>
    pessoa.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pessoa.cpf.includes(searchTerm) ||
    pessoa.email.toLowerCase().includes(searchTerm.toLowerCase())
  ).slice(0, 8);

  const handleSelect = (pessoa: UserType) => {
    onSelect(pessoa);
    setSearchTerm(pessoa.nome);
    setShowSuggestions(false);
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder={placeholder}
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          className="pl-10"
        />
      </div>

      {showSuggestions && (searchTerm.length > 0 || (!searchTerm && pessoas.length > 0)) && (
        <Card className="absolute top-full left-0 right-0 z-50 mt-1 max-h-64 overflow-y-auto">
          <CardContent className="p-2">
            <div className="space-y-1">
              {(searchTerm.length > 0 ? filteredPessoas : pessoas.slice(0, 8)).map((pessoa) => (
                <div
                  key={pessoa.id}
                  className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer"
                  onClick={() => handleSelect(pessoa)}
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium">{pessoa.nome}</p>
                    <p className="text-xs text-gray-500">{pessoa.cpf} • {pessoa.tipoPessoa}</p>
                  </div>
                  <Badge variant="default" className="text-xs">
                    CNH {pessoa.categoriaCnh}
                  </Badge>
                </div>
              ))}
            </div>

            {searchTerm.length > 0 && filteredPessoas.length === 0 && (
              <div className="text-center py-4 text-gray-500">
                <User className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Nenhuma pessoa encontrada</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {showSuggestions && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowSuggestions(false)}
        />
      )}
    </div>
  );
};
