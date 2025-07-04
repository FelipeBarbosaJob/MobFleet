import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Edit, Trash2, Car } from "lucide-react";
import { VeiculoForm } from "@/components/VeiculoForm";
import { VeiculoDetails } from "@/components/VeiculoDetails";
import { ViewToggle } from "@/components/ViewToggle";
import { useToast } from "@/hooks/use-toast";
import { Veiculo } from "@/types";
import { apiService } from "@/services/apiService";

const Veiculos = () => {
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingVeiculo, setEditingVeiculo] = useState<Veiculo | null>(null);
  const [selectedVeiculo, setSelectedVeiculo] = useState<Veiculo | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const { toast } = useToast();

  useEffect(() => {
    loadVeiculos();
  }, []);

  const loadVeiculos = async () => {
    try {
      setLoading(true);
      const data = await apiService.getVeiculos();
      setVeiculos(data);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao carregar veículos. Verifique se a API está rodando.",
        variant: "destructive"
      });
      console.error('Erro ao carregar veículos:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredVeiculos = veiculos.filter(veiculo =>
    veiculo.placa.toLowerCase().includes(searchTerm.toLowerCase()) ||
    veiculo.modelo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    veiculo.marca.toLowerCase().includes(searchTerm.toLowerCase()) ||
    veiculo.id.toString().includes(searchTerm)
  );

  const handleSaveVeiculo = async (veiculoData: any) => {
    try {
      if (editingVeiculo) {
        await apiService.updateVeiculo(editingVeiculo.id, veiculoData);
        toast({
          title: "Veículo atualizado",
          description: "Os dados do veículo foram atualizados com sucesso.",
        });
      } else {
        await apiService.createVeiculo(veiculoData);
        toast({
          title: "Veículo cadastrado",
          description: "Novo veículo foi cadastrado com sucesso.",
        });
      }
      await loadVeiculos();
      setShowForm(false);
      setEditingVeiculo(null);
    } catch (error) {
      toast({
        title: "Erro",
        description: editingVeiculo ? "Erro ao atualizar veículo" : "Erro ao cadastrar veículo",
        variant: "destructive"
      });
      console.error('Erro ao salvar veículo:', error);
    }
  };

  const handleEditVeiculo = (veiculo: Veiculo) => {
    setEditingVeiculo(veiculo);
    setShowForm(true);
    setSelectedVeiculo(null);
  };

  const handleDeleteVeiculo = async (veiculo: Veiculo) => {
    if (window.confirm(`Tem certeza que deseja excluir o veículo ${veiculo.placa}?`)) {
      try {
        await apiService.deleteVeiculo(veiculo.id);
        toast({
          title: "Veículo excluído",
          description: "O veículo foi removido do sistema.",
          variant: "destructive"
        });
        await loadVeiculos();
        setSelectedVeiculo(null);
      } catch (error) {
        toast({
          title: "Erro",
          description: "Erro ao excluir veículo",
          variant: "destructive"
        });
        console.error('Erro ao excluir veículo:', error);
      }
    }
  };

  const renderVeiculoCard = (veiculo: Veiculo) => (
    <Card 
      key={veiculo.id} 
      className="hover:shadow-lg transition-shadow cursor-pointer"
      onClick={() => setSelectedVeiculo(veiculo)}
    >
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg font-semibold text-gray-900">
            {veiculo.placa}
          </CardTitle>
          <Badge variant="outline" className="capitalize">
            {veiculo.tipo}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-sm text-gray-600">
          <span className="font-medium">{veiculo.marca}</span> {veiculo.modelo}
        </p>
        <p className="text-sm text-gray-600">Ano: {veiculo.ano}</p>
        <p className="text-sm text-gray-600">Cor: {veiculo.cor}</p>
        <p className="text-sm text-gray-600">KM: {veiculo.KM.toLocaleString()}</p>
        <p className="text-sm text-gray-600 capitalize">Combustível: {veiculo.combustivel}</p>
        
        <div className="flex gap-2 pt-2">
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              handleEditVeiculo(veiculo);
            }}
          >
            <Edit className="h-3 w-3 mr-1" />
            Editar
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              handleDeleteVeiculo(veiculo);
            }}
            className="text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-3 w-3 mr-1" />
            Excluir
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderVeiculoListItem = (veiculo: Veiculo) => (
    <div 
      key={veiculo.id}
      className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer flex justify-between items-center"
      onClick={() => setSelectedVeiculo(veiculo)}
    >
      <div className="flex-1 grid grid-cols-5 gap-4">
        <div>
          <p className="font-semibold">{veiculo.id}</p>
          <Badge variant="outline" className="capitalize mt-1">
            {veiculo.tipo}
          </Badge>
        </div>
        <div>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Placa:</span> {veiculo.placa}
          </p>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Marca:</span> {veiculo.marca}
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Modelo:</span> {veiculo.modelo}
          </p>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Ano:</span> {veiculo.ano}
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Cor:</span> {veiculo.cor}
          </p>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Combustível:</span> {veiculo.combustivel}
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-600">
            <span className="font-medium">KM:</span> {veiculo.KM.toLocaleString()}
          </p>
        </div>
      </div>
      <div className="flex gap-2 ml-4">
        <Button
          size="sm"
          variant="outline"
          onClick={(e) => {
            e.stopPropagation();
            handleEditVeiculo(veiculo);
          }}
        >
          <Edit className="h-3 w-3 mr-1" />
          Editar
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={(e) => {
            e.stopPropagation();
            handleDeleteVeiculo(veiculo);
          }}
          className="text-red-600 hover:text-red-700"
        >
          <Trash2 className="h-3 w-3 mr-1" />
          Excluir
        </Button>
      </div>
    </div>
  );

  if (showForm) {
    return (
      <VeiculoForm
        veiculo={editingVeiculo}
        onSave={handleSaveVeiculo}
        onCancel={() => {
          setShowForm(false);
          setEditingVeiculo(null);
        }}
      />
    );
  }

  if (selectedVeiculo) {
    return (
      <VeiculoDetails
        veiculo={selectedVeiculo}
        onEdit={() => handleEditVeiculo(selectedVeiculo)}
        onDelete={() => handleDeleteVeiculo(selectedVeiculo)}
        onBack={() => setSelectedVeiculo(null)}
      />
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando veículos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Veículos</h1>
          <p className="text-gray-600 mt-2">Gerenciar cadastro de veículos</p>
        </div>
        <div className="flex gap-4 items-center">
          <ViewToggle view={viewMode} onViewChange={setViewMode} />
          <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Cadastrar Veículo
          </Button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder="Buscar por placa, modelo, marca ou ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVeiculos.map(renderVeiculoCard)}
        </div>
      ) : (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">ID</TableHead>
                <TableHead>Placa</TableHead>
                <TableHead>Marca</TableHead>
                <TableHead>Modelo</TableHead>
                <TableHead>Ano</TableHead>
                <TableHead>Cor</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Combustível</TableHead>
                <TableHead>KM</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredVeiculos.map((veiculo) => (
                <TableRow 
                  key={veiculo.id}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => setSelectedVeiculo(veiculo)}
                >
                  <TableCell className="font-medium">{veiculo.id}</TableCell>
                  <TableCell className="font-medium">{veiculo.placa}</TableCell>
                  <TableCell>{veiculo.marca}</TableCell>
                  <TableCell>{veiculo.modelo}</TableCell>
                  <TableCell>{veiculo.ano}</TableCell>
                  <TableCell>{veiculo.cor}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {veiculo.tipo}
                    </Badge>
                  </TableCell>
                  <TableCell className="capitalize">{veiculo.combustivel}</TableCell>
                  <TableCell>{veiculo.KM.toLocaleString()}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditVeiculo(veiculo);
                        }}
                      >
                        <Edit className="h-3 w-3 mr-1" />
                        Editar
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteVeiculo(veiculo);
                        }}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-3 w-3 mr-1" />
                        Excluir
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {filteredVeiculos.length === 0 && !loading && (
        <div className="text-center py-12">
          <Car className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm ? "Nenhum veículo encontrado" : "Nenhum veículo cadastrado"}
          </h3>
          <p className="text-gray-600 mb-4">
            {searchTerm 
              ? "Tente buscar com outros termos" 
              : "Comece cadastrando um novo veículo"
            }
          </p>
          {!searchTerm && (
            <Button onClick={() => setShowForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Cadastrar Primeiro Veículo
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default Veiculos;
