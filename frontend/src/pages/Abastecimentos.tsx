
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Edit, Trash2, Fuel, LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiService } from "@/services/apiService";
import { Abastecimento } from "@/types";
import AbastecimentoForm from "@/components/AbastecimentoForm";
import AbastecimentoDetails from "@/components/AbastecimentoDetails";
import { ViewToggle } from "@/components/ViewToggle";

const Abastecimentos = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAbastecimento, setSelectedAbastecimento] = useState<Abastecimento | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAbastecimento, setEditingAbastecimento] = useState<Abastecimento | null>(null);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Query para buscar abastecimentos
  const { data: abastecimentos = [], isLoading, error } = useQuery({
    queryKey: ['abastecimentos'],
    queryFn: apiService.getAbastecimentos,
  });

  // Mutation para deletar abastecimento
  const deleteAbastecimentoMutation = useMutation({
    mutationFn: (id: number) => apiService.deleteAbastecimento(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['abastecimentos'] });
      toast({
        title: "Sucesso",
        description: "Abastecimento excluído com sucesso!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao excluir abastecimento",
        variant: "destructive",
      });
    },
  });

  // Filtrar abastecimentos
  const filteredAbastecimentos = abastecimentos.filter((abastecimento) =>
    abastecimento.placaVeiculo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    abastecimento.modeloVeiculo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    abastecimento.tipoCombustivel.toLowerCase().includes(searchTerm.toLowerCase()) ||
    abastecimento.id.toString().includes(searchTerm)
  );

  const handleEdit = (abastecimento: Abastecimento) => {
    setEditingAbastecimento(abastecimento);
    setIsFormOpen(true);
    setSelectedAbastecimento(null);
  };

  const handleDelete = (abastecimento: Abastecimento) => {
    if (window.confirm(`Tem certeza que deseja excluir o abastecimento ID ${abastecimento.id}?`)) {
      deleteAbastecimentoMutation.mutate(abastecimento.id);
    }
  };

  const handleViewDetails = (abastecimento: Abastecimento) => {
    setSelectedAbastecimento(abastecimento);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingAbastecimento(null);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR').format(new Date(date));
  };

  const getCombustivelColor = (tipo: string) => {
    switch (tipo.toLowerCase()) {
      case 'gasolina':
        return 'bg-red-100 text-red-800';
      case 'diesel':
        return 'bg-blue-100 text-blue-800';
      case 'etanol':
        return 'bg-green-100 text-green-800';
      case 'eletrico':
        return 'bg-yellow-100 text-yellow-800';
      case 'gnv':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Renderizar card do abastecimento
  const renderAbastecimentoCard = (abastecimento: Abastecimento) => (
    <Card 
      key={abastecimento.id} 
      className="hover:shadow-lg transition-shadow cursor-pointer"
      onClick={() => handleViewDetails(abastecimento)}
    >
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">{abastecimento.id}</CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              {formatDate(abastecimento.dataAbastecimento)}
            </p>
          </div>
          <Badge className={getCombustivelColor(abastecimento.tipoCombustivel)}>
            {abastecimento.tipoCombustivel}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <p className="font-semibold text-gray-900">{abastecimento.placaVeiculo}</p>
          <p className="text-sm text-gray-600">{abastecimento.modeloVeiculo}</p>
        </div>
        
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-gray-500">Quantidade:</span>
            <p className="font-medium">{abastecimento.quantidade} {abastecimento.unidade}</p>
          </div>
          <div>
            <span className="text-gray-500">Valor:</span>
            <p className="font-medium">{formatCurrency(abastecimento.valorAbastecido)}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-gray-500">KM:</span>
            <p className="font-medium">{abastecimento.ultimoKm.toLocaleString()} km</p>
          </div>
          <div>
            <span className="text-gray-500">Preço/L:</span>
            <p className="font-medium">{formatCurrency(abastecimento.valorAbastecido / abastecimento.quantidade)}</p>
          </div>
        </div>

        <div className="flex gap-2 pt-3 border-t">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(abastecimento);
            }}
            className="flex-1"
          >
            <Edit className="h-4 w-4 mr-1" />
            Editar
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(abastecimento);
            }}
            className="flex-1 text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Excluir
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  // Renderizar item da lista
  const renderAbastecimentoListItem = (abastecimento: Abastecimento) => (
    <div 
      key={abastecimento.id}
      className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer flex justify-between items-center"
      onClick={() => handleViewDetails(abastecimento)}
    >
      <div className="flex-1 grid grid-cols-5 gap-4">
        <div>
          <p className="font-semibold">{abastecimento.id}</p>
          <Badge className={getCombustivelColor(abastecimento.tipoCombustivel)} variant="outline">
            {abastecimento.tipoCombustivel}
          </Badge>
        </div>
        <div>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Veículo:</span> {abastecimento.placaVeiculo}
          </p>
          <p className="text-sm text-gray-600">{abastecimento.modeloVeiculo}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Quantidade:</span> {abastecimento.quantidade} {abastecimento.unidade}
          </p>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Valor:</span> {formatCurrency(abastecimento.valorAbastecido)}
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Data:</span> {formatDate(abastecimento.dataAbastecimento)}
          </p>
          <p className="text-sm text-gray-600">
            <span className="font-medium">KM:</span> {abastecimento.ultimoKm.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Preço/L:</span> {formatCurrency(abastecimento.valorAbastecido / abastecimento.quantidade)}
          </p>
        </div>
      </div>
      <div className="flex gap-2 ml-4">
        <Button
          size="sm"
          variant="outline"
          onClick={(e) => {
            e.stopPropagation();
            handleEdit(abastecimento);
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
            handleDelete(abastecimento);
          }}
          className="text-red-600 hover:text-red-700"
        >
          <Trash2 className="h-3 w-3 mr-1" />
          Excluir
        </Button>
      </div>
    </div>
  );

  if (isFormOpen) {
    return (
      <AbastecimentoForm
        abastecimento={editingAbastecimento}
        isOpen={isFormOpen}
        onClose={handleFormClose}
      />
    );
  }

  if (selectedAbastecimento) {
    return (
      <AbastecimentoDetails
        abastecimento={selectedAbastecimento}
        onEdit={() => handleEdit(selectedAbastecimento)}
        onDelete={() => handleDelete(selectedAbastecimento)}
        onBack={() => setSelectedAbastecimento(null)}
      />
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-lg">Carregando abastecimentos...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-lg text-red-600">Erro ao carregar abastecimentos</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Fuel className="h-6 w-6 text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-900">Abastecimentos</h1>
        </div>
        <div className="flex gap-4 items-center">
          <ViewToggle view={view} onViewChange={setView} />
          <Button onClick={() => setIsFormOpen(true)} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Novo Abastecimento
          </Button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder="Buscar por ID, placa, modelo ou combustível..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {view === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAbastecimentos.map(renderAbastecimentoCard)}
        </div>
      ) : (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">ID</TableHead>
                <TableHead>Veículo</TableHead>
                <TableHead>Combustível</TableHead>
                <TableHead>Quantidade</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>KM</TableHead>
                <TableHead>Preço/L</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAbastecimentos.map((abastecimento) => (
                <TableRow 
                  key={abastecimento.id}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => handleViewDetails(abastecimento)}
                >
                  <TableCell className="font-medium">{abastecimento.id}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{abastecimento.placaVeiculo}</p>
                      <p className="text-sm text-gray-600">{abastecimento.modeloVeiculo}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getCombustivelColor(abastecimento.tipoCombustivel)} variant="outline">
                      {abastecimento.tipoCombustivel}
                    </Badge>
                  </TableCell>
                  <TableCell>{abastecimento.quantidade} {abastecimento.unidade}</TableCell>
                  <TableCell>{formatCurrency(abastecimento.valorAbastecido)}</TableCell>
                  <TableCell>{formatDate(abastecimento.dataAbastecimento)}</TableCell>
                  <TableCell>{abastecimento.ultimoKm.toLocaleString()} km</TableCell>
                  <TableCell>{formatCurrency(abastecimento.valorAbastecido / abastecimento.quantidade)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(abastecimento);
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
                          handleDelete(abastecimento);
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

      {filteredAbastecimentos.length === 0 && (
        <div className="text-center py-12">
          <Fuel className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm ? "Nenhum abastecimento encontrado" : "Nenhum abastecimento cadastrado"}
          </h3>
          <p className="text-gray-600 mb-4">
            {searchTerm 
              ? "Tente buscar com outros termos" 
              : "Comece cadastrando um novo abastecimento"
            }
          </p>
          {!searchTerm && (
            <Button onClick={() => setIsFormOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Cadastrar Primeiro Abastecimento
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default Abastecimentos;
