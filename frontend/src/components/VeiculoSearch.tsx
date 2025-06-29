
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Car } from "lucide-react";
import { apiService } from "@/services/apiService";
import { Veiculo } from "@/types";

interface VeiculoSearchProps {
  onSelect: (veiculo: Veiculo) => void;
  placeholder?: string;
  className?: string;
  selectedId?: number;
}

export const VeiculoSearch = ({ onSelect, placeholder = "Buscar veículo...", className = "", selectedId }: VeiculoSearchProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadVeiculos();
  }, []);

  useEffect(() => {
    if (selectedId) {
      const selectedVeiculo = veiculos.find(v => v.id === selectedId);
      if (selectedVeiculo) {
        setSearchTerm(selectedVeiculo.placa);
      }
    }
  }, [selectedId, veiculos]);

  const loadVeiculos = async () => {
    try {
      setLoading(true);
      const data = await apiService.getVeiculos();
      setVeiculos(data);
    } catch (error) {
      console.error('Erro ao carregar veículos:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredVeiculos = veiculos.filter(veiculo =>
    veiculo.placa.toLowerCase().includes(searchTerm.toLowerCase()) ||
    veiculo.modelo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    veiculo.marca.toLowerCase().includes(searchTerm.toLowerCase())
  ).slice(0, 8);

  const handleSelect = (veiculo: Veiculo) => {
    onSelect(veiculo);
    setSearchTerm(veiculo.placa);
    setShowSuggestions(false);
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Car className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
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

      {showSuggestions && (searchTerm.length > 0 || (!searchTerm && veiculos.length > 0)) && (
        <Card className="absolute top-full left-0 right-0 z-50 mt-1 max-h-64 overflow-y-auto">
          <CardContent className="p-2">
            <div className="space-y-1">
              {(searchTerm.length > 0 ? filteredVeiculos : veiculos.slice(0, 8)).map((veiculo) => (
                <div
                  key={veiculo.id}
                  className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer"
                  onClick={() => handleSelect(veiculo)}
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium">{veiculo.placa}</p>
                    <p className="text-xs text-gray-500">{veiculo.marca} {veiculo.modelo} • {veiculo.ano}</p>
                  </div>
                  <div className="flex gap-1">
                    <Badge variant="outline" className="text-xs capitalize">
                      {veiculo.tipo}
                    </Badge>
                    <Badge variant="secondary" className="text-xs capitalize">
                      {veiculo.combustivel}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>

            {searchTerm.length > 0 && filteredVeiculos.length === 0 && (
              <div className="text-center py-4 text-gray-500">
                <Car className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Nenhum veículo encontrado</p>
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
