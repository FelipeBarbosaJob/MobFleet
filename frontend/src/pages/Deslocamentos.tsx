
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Edit, Trash2, Route, CheckCircle } from "lucide-react";
import { DeslocamentoForm } from "@/components/DeslocamentoForm";
import { DeslocamentoDetails } from "@/components/DeslocamentoDetails";
import { FinalizarDeslocamentoDialog } from "@/components/FinalizarDeslocamentoDialog";
import { ViewToggle } from "@/components/ViewToggle";
import { useToast } from "@/hooks/use-toast";
import { Deslocamento } from "@/types";
import { apiService } from "@/services/apiService";

const Deslocamentos = () => {
  const [deslocamentos, setDeslocamentos] = useState<Deslocamento[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingDeslocamento, setEditingDeslocamento] = useState<Deslocamento | null>(null);
  const [selectedDeslocamento, setSelectedDeslocamento] = useState<Deslocamento | null>(null);
  const [finalizarDeslocamento, setFinalizarDeslocamento] = useState<Deslocamento | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const { toast } = useToast();

  useEffect(() => {
    loadDeslocamentos();
  }, []);

  const loadDeslocamentos = async () => {
    try {
      setLoading(true);
      const data = await apiService.getDeslocamentos();
      setDeslocamentos(data);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao carregar deslocamentos. Verifique se a API está rodando.",
        variant: "destructive"
      });
      console.error('Erro ao carregar deslocamentos:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredDeslocamentos = deslocamentos
    .filter(deslocamento =>
      deslocamento.nomePessoa?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      deslocamento.placaVeiculo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      deslocamento.modeloVeiculo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      deslocamento.id.toString().includes(searchTerm)
    )
    .sort((a, b) => {
      // Ordenar por status: em andamento primeiro
      const aEmAndamento = !a.dataHoraFinal;
      const bEmAndamento = !b.dataHoraFinal;
      
      if (aEmAndamento && !bEmAndamento) return -1;
      if (!aEmAndamento && bEmAndamento) return 1;
      
      // Se ambos têm o mesmo status, ordenar por ID (mais recente primeiro)
      return b.id - a.id;
    });

  const handleSaveDeslocamento = async (deslocamentoData: any) => {
    try {
      if (editingDeslocamento) {
        await apiService.updateDeslocamento(editingDeslocamento.id, deslocamentoData);
        toast({
          title: "Deslocamento atualizado",
          description: "Os dados do deslocamento foram atualizados com sucesso.",
        });
      } else {
        await apiService.createDeslocamento(deslocamentoData);
        toast({
          title: "Deslocamento iniciado",
          description: "Novo deslocamento foi iniciado com sucesso.",
        });
      }
      await loadDeslocamentos();
      setShowForm(false);
      setEditingDeslocamento(null);
    } catch (error) {
      toast({
        title: "Erro",
        description: editingDeslocamento ? "Erro ao atualizar deslocamento" : "Erro ao iniciar deslocamento",
        variant: "destructive"
      });
      console.error('Erro ao salvar deslocamento:', error);
    }
  };

  const handleFinalizarDeslocamento = async (id: number, data: any) => {
    try {
      await apiService.finalizarDeslocamento(id, data);
      toast({
        title: "Deslocamento finalizado",
        description: "O deslocamento foi finalizado com sucesso.",
      });
      await loadDeslocamentos();
      setFinalizarDeslocamento(null);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao finalizar deslocamento",
        variant: "destructive"
      });
      console.error('Erro ao finalizar deslocamento:', error);
    }
  };

  const handleEditDeslocamento = (deslocamento: Deslocamento) => {
    setEditingDeslocamento(deslocamento);
    setShowForm(true);
    setSelectedDeslocamento(null);
  };

  const handleDeleteDeslocamento = async (deslocamento: Deslocamento) => {
    if (window.confirm(`Tem certeza que deseja excluir o deslocamento ID ${deslocamento.id}?`)) {
      try {
        await apiService.deleteDeslocamento(deslocamento.id);
        toast({
          title: "Deslocamento excluído",
          description: "O deslocamento foi removido do sistema.",
          variant: "destructive"
        });
        await loadDeslocamentos();
        setSelectedDeslocamento(null);
      } catch (error) {
        toast({
          title: "Erro",
          description: "Erro ao excluir deslocamento",
          variant: "destructive"
        });
        console.error('Erro ao excluir deslocamento:', error);
      }
    }
  };

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  };

  const renderDeslocamentoCard = (deslocamento: Deslocamento) => (
    <Card 
      key={deslocamento.id} 
      className="hover:shadow-lg transition-shadow cursor-pointer"
      onClick={() => setSelectedDeslocamento(deslocamento)}
    >
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg font-semibold text-gray-900">
            ID {deslocamento.id}
          </CardTitle>
          <Badge variant={deslocamento.dataHoraFinal ? "default" : "secondary"}>
            {deslocamento.dataHoraFinal ? "Finalizado" : "Em andamento"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-sm text-gray-600">
          <span className="font-medium">Pessoa:</span> {deslocamento.nomePessoa}
        </p>
        <p className="text-sm text-gray-600">
          <span className="font-medium">Veículo:</span> {deslocamento.placaVeiculo} - {deslocamento.modeloVeiculo}
        </p>
        <p className="text-sm text-gray-600">
          <span className="font-medium">KM Inicial:</span> {deslocamento.kmInicial}
        </p>
        {deslocamento.kmFinal && (
          <p className="text-sm text-gray-600">
            <span className="font-medium">KM Final:</span> {deslocamento.kmFinal}
          </p>
        )}
        {deslocamento.deslocamentoKM && (
          <p className="text-sm text-gray-600">
            <span className="font-medium">Distância:</span> {deslocamento.deslocamentoKM} km
          </p>
        )}
        <p className="text-sm text-gray-600">
          <span className="font-medium">Início:</span> {new Date(deslocamento.dataHoraInicial).toLocaleString()}
        </p>
        {deslocamento.dataHoraFinal && (
          <p className="text-sm text-gray-600">
            <span className="font-medium">Término:</span> {new Date(deslocamento.dataHoraFinal).toLocaleString()}
          </p>
        )}
        
        <div className="flex gap-2 pt-2">
          {!deslocamento.dataHoraFinal && (
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                setFinalizarDeslocamento(deslocamento);
              }}
              className="text-green-600 hover:text-green-700"
            >
              <CheckCircle className="h-3 w-3 mr-1" />
              Finalizar
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              handleEditDeslocamento(deslocamento);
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
              handleDeleteDeslocamento(deslocamento);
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

  const renderDeslocamentoListItem = (deslocamento: Deslocamento) => (
    <div 
      key={deslocamento.id}
      className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer flex justify-between items-center"
      onClick={() => setSelectedDeslocamento(deslocamento)}
    >
      <div className="flex-1 grid grid-cols-5 gap-4">
        <div>
          <p className="font-semibold">{deslocamento.id}</p>
          <Badge variant={deslocamento.dataHoraFinal ? "default" : "secondary"} className="mt-1">
            {deslocamento.dataHoraFinal ? "Finalizado" : "Em andamento"}
          </Badge>
        </div>
        <div>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Pessoa:</span> {deslocamento.nomePessoa}
          </p>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Veículo:</span> {deslocamento.placaVeiculo}
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-600">
            <span className="font-medium">KM Inicial:</span> {deslocamento.kmInicial}
          </p>
          {deslocamento.kmFinal && (
            <p className="text-sm text-gray-600">
              <span className="font-medium">KM Final:</span> {deslocamento.kmFinal}
            </p>
          )}
        </div>
        <div>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Início:</span> {new Date(deslocamento.dataHoraInicial).toLocaleString()}
          </p>
          {deslocamento.dataHoraFinal && (
            <p className="text-sm text-gray-600">
              <span className="font-medium">Término:</span> {formatTime(deslocamento.dataHoraFinal)}
            </p>
          )}
        </div>
        <div>
          {deslocamento.deslocamentoKM && (
            <p className="text-sm text-gray-600">
              <span className="font-medium">Distância:</span> {deslocamento.deslocamentoKM} km
            </p>
          )}
        </div>
      </div>
      <div className="flex gap-2 ml-4">
        {!deslocamento.dataHoraFinal && (
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              setFinalizarDeslocamento(deslocamento);
            }}
            className="text-green-600 hover:text-green-700"
          >
            <CheckCircle className="h-3 w-3 mr-1" />
            Finalizar
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          onClick={(e) => {
            e.stopPropagation();
            handleEditDeslocamento(deslocamento);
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
            handleDeleteDeslocamento(deslocamento);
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
      <DeslocamentoForm
        deslocamento={editingDeslocamento}
        onSave={handleSaveDeslocamento}
        onCancel={() => {
          setShowForm(false);
          setEditingDeslocamento(null);
        }}
      />
    );
  }

  if (selectedDeslocamento) {
    return (
      <DeslocamentoDetails
        deslocamento={selectedDeslocamento}
        onEdit={() => handleEditDeslocamento(selectedDeslocamento)}
        onFinalizar={() => setFinalizarDeslocamento(selectedDeslocamento)}
        onBack={() => setSelectedDeslocamento(null)}
      />
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando deslocamentos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Deslocamentos</h1>
          <p className="text-gray-600 mt-2">Gerenciar deslocamentos de veículos</p>
        </div>
        <div className="flex gap-4 items-center">
          <ViewToggle view={viewMode} onViewChange={setViewMode} />
          <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Iniciar Deslocamento
          </Button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder="Buscar por pessoa, veículo ou ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDeslocamentos.map(renderDeslocamentoCard)}
        </div>
      ) : (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">ID</TableHead>
                <TableHead>Pessoa</TableHead>
                <TableHead>Veículo</TableHead>
                <TableHead>KM Inicial</TableHead>
                <TableHead>KM Final</TableHead>
                <TableHead>Distância</TableHead>
                <TableHead>Início</TableHead>
                <TableHead>Término</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDeslocamentos.map((deslocamento) => (
                <TableRow 
                  key={deslocamento.id}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => setSelectedDeslocamento(deslocamento)}
                >
                  <TableCell className="font-medium">{deslocamento.id}</TableCell>
                  <TableCell className="font-medium">{deslocamento.nomePessoa}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{deslocamento.placaVeiculo}</p>
                      <p className="text-sm text-gray-600">{deslocamento.modeloVeiculo}</p>
                    </div>
                  </TableCell>
                  <TableCell>{deslocamento.kmInicial}</TableCell>
                  <TableCell>{deslocamento.kmFinal || '-'}</TableCell>
                  <TableCell>{deslocamento.deslocamentoKM ? `${deslocamento.deslocamentoKM} km` : '-'}</TableCell>
                  <TableCell>{new Date(deslocamento.dataHoraInicial).toLocaleString()}</TableCell>
                  <TableCell>{deslocamento.dataHoraFinal ? new Date(deslocamento.dataHoraFinal).toLocaleString() : '-'}</TableCell>
                  <TableCell>
                    <Badge variant={deslocamento.dataHoraFinal ? "default" : "secondary"}>
                      {deslocamento.dataHoraFinal ? "Finalizado" : "Em andamento"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      {!deslocamento.dataHoraFinal && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFinalizarDeslocamento(deslocamento);
                          }}
                          className="text-green-600 hover:text-green-700"
                        >
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Finalizar
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditDeslocamento(deslocamento);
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
                          handleDeleteDeslocamento(deslocamento);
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

      {filteredDeslocamentos.length === 0 && !loading && (
        <div className="text-center py-12">
          <Route className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm ? "Nenhum deslocamento encontrado" : "Nenhum deslocamento cadastrado"}
          </h3>
          <p className="text-gray-600 mb-4">
            {searchTerm 
              ? "Tente buscar com outros termos" 
              : "Comece iniciando um novo deslocamento"
            }
          </p>
          {!searchTerm && (
            <Button onClick={() => setShowForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Iniciar Primeiro Deslocamento
            </Button>
          )}
        </div>
      )}

      {finalizarDeslocamento && (
        <FinalizarDeslocamentoDialog
          open={!!finalizarDeslocamento}
          onOpenChange={() => setFinalizarDeslocamento(null)}
          deslocamento={finalizarDeslocamento}
          onFinalizar={handleFinalizarDeslocamento}
        />
      )}
    </div>
  );
};

export default Deslocamentos;
