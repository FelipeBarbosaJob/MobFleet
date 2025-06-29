
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, User, Car } from "lucide-react";
import { apiService } from "@/services/apiService";
import { User as UserType, Veiculo } from "@/types";

interface SmartSearchProps {
  onSelect: (item: UserType | Veiculo, type: 'pessoa' | 'veiculo') => void;
  placeholder?: string;
  className?: string;
}

export const SmartSearch = ({ onSelect, placeholder = "Buscar pessoa ou veículo...", className = "" }: SmartSearchProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [pessoas, setPessoas] = useState<UserType[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [pessoasData, veiculosData] = await Promise.all([
        apiService.getPessoas().catch(() => []),
        apiService.getVeiculos().catch(() => [])
      ]);
      setPessoas(pessoasData.slice(0, 10)); // Limitar para performance
      setVeiculos(veiculosData.slice(0, 10));
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPessoas = pessoas.filter(pessoa =>
    pessoa.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pessoa.cpf.includes(searchTerm) ||
    pessoa.email.toLowerCase().includes(searchTerm.toLowerCase())
  ).slice(0, 5);

  const filteredVeiculos = veiculos.filter(veiculo =>
    veiculo.placa.toLowerCase().includes(searchTerm.toLowerCase()) ||
    veiculo.modelo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    veiculo.marca.toLowerCase().includes(searchTerm.toLowerCase())
  ).slice(0, 5);

  const handleSelect = (item: UserType | Veiculo, type: 'pessoa' | 'veiculo') => {
    onSelect(item, type);
    setSearchTerm(type === 'pessoa' ? (item as UserType).nome : (item as Veiculo).placa);
    setShowSuggestions(false);
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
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

      {showSuggestions && (searchTerm.length > 0 || (!searchTerm && (pessoas.length > 0 || veiculos.length > 0))) && (
        <Card className="absolute top-full left-0 right-0 z-50 mt-1 max-h-96 overflow-y-auto">
          <CardContent className="p-2">
            {/* Pessoas */}
            {(searchTerm.length > 0 ? filteredPessoas : pessoas.slice(0, 5)).length > 0 && (
              <div className="mb-3">
                <div className="flex items-center gap-2 mb-2 px-2">
                  <User className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium text-gray-700">Pessoas</span>
                </div>
                <div className="space-y-1">
                  {(searchTerm.length > 0 ? filteredPessoas : pessoas.slice(0, 5)).map((pessoa) => (
                    <div
                      key={pessoa.id}
                      className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer"
                      onClick={() => handleSelect(pessoa, 'pessoa')}
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium">{pessoa.nome}</p>
                        <p className="text-xs text-gray-500">{pessoa.cpf} • {pessoa.email}</p>
                      </div>
                      <Badge variant={pessoa.ativo ? "default" : "secondary"} className="text-xs">
                        {pessoa.ativo ? "Ativo" : "Inativo"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Veículos */}
            {(searchTerm.length > 0 ? filteredVeiculos : veiculos.slice(0, 5)).length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2 px-2">
                  <Car className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium text-gray-700">Veículos</span>
                </div>
                <div className="space-y-1">
                  {(searchTerm.length > 0 ? filteredVeiculos : veiculos.slice(0, 5)).map((veiculo) => (
                    <div
                      key={veiculo.id}
                      className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer"
                      onClick={() => handleSelect(veiculo, 'veiculo')}
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium">{veiculo.placa}</p>
                        <p className="text-xs text-gray-500">{veiculo.marca} {veiculo.modelo} • {veiculo.ano}</p>
                      </div>
                      <Badge variant="outline" className="text-xs capitalize">
                        {veiculo.tipo}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {searchTerm.length > 0 && filteredPessoas.length === 0 && filteredVeiculos.length === 0 && (
              <div className="text-center py-4 text-gray-500">
                <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Nenhum resultado encontrado</p>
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