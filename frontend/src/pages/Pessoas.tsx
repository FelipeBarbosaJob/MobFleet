import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Edit, Trash2, Users } from "lucide-react";
import { PessoaForm } from "@/components/PessoaForm";
import { PessoaDetails } from "@/components/PessoaDetails";
import { ViewToggle } from "@/components/ViewToggle";
import { useToast } from "@/hooks/use-toast";
import { User } from "@/types";
import { apiService } from "@/services/apiService";

const Pessoas = () => {
  const [pessoas, setPessoas] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingPessoa, setEditingPessoa] = useState<User | null>(null);
  const [selectedPessoa, setSelectedPessoa] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const { toast } = useToast();

  useEffect(() => {
    loadPessoas();
  }, []);

  const loadPessoas = async () => {
    try {
      setLoading(true);
      const data = await apiService.getPessoas();
      setPessoas(data);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao carregar pessoas. Verifique se a API está rodando.",
        variant: "destructive"
      });
      console.error('Erro ao carregar pessoas:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPessoas = pessoas.filter(pessoa =>
    pessoa.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pessoa.cpf.includes(searchTerm) ||
    pessoa.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pessoa.id.toString().includes(searchTerm)
  );

  const handleSavePessoa = async (pessoaData: any) => {
    try {
      if (editingPessoa) {
        await apiService.updatePessoa(editingPessoa.id, pessoaData);
        toast({
          title: "Pessoa atualizada",
          description: "Os dados da pessoa foram atualizados com sucesso.",
        });
      } else {
        await apiService.createPessoa(pessoaData);
        toast({
          title: "Pessoa cadastrada",
          description: "Nova pessoa foi cadastrada com sucesso.",
        });
      }
      await loadPessoas();
      setShowForm(false);
      setEditingPessoa(null);
    } catch (error) {
      toast({
        title: "Erro",
        description: editingPessoa ? "Erro ao atualizar pessoa" : "Erro ao cadastrar pessoa",
        variant: "destructive"
      });
      console.error('Erro ao salvar pessoa:', error);
    }
  };

  const handleEditPessoa = (pessoa: User) => {
    setEditingPessoa(pessoa);
    setShowForm(true);
    setSelectedPessoa(null);
  };

  const handleDeletePessoa = async (pessoa: User) => {
    if (window.confirm(`Tem certeza que deseja excluir ${pessoa.nome}?`)) {
      try {
        await apiService.deletePessoa(pessoa.id);
        toast({
          title: "Pessoa excluída",
          description: "A pessoa foi removida do sistema.",
          variant: "destructive"
        });
        await loadPessoas();
        setSelectedPessoa(null);
      } catch (error) {
        toast({
          title: "Erro",
          description: "Erro ao excluir pessoa",
          variant: "destructive"
        });
        console.error('Erro ao excluir pessoa:', error);
      }
    }
  };

  const renderPessoaCard = (pessoa: User) => (
    <Card 
      key={pessoa.id} 
      className="hover:shadow-lg transition-shadow cursor-pointer"
      onClick={() => setSelectedPessoa(pessoa)}
    >
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg font-semibold text-gray-900">
            {pessoa.nome}
          </CardTitle>
          <Badge variant={pessoa.ativo ? "default" : "secondary"}>
            {pessoa.ativo ? "Ativo" : "Inativo"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-sm text-gray-600">CPF: {pessoa.cpf}</p>
        <p className="text-sm text-gray-600">Email: {pessoa.email}</p>
        <p className="text-sm text-gray-600">Tipo: {pessoa.tipoPessoa}</p>
        <p className="text-sm text-gray-600">CNH: {pessoa.categoriaCnh}</p>
        
        <div className="flex gap-2 pt-2">
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              handleEditPessoa(pessoa);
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
              handleDeletePessoa(pessoa);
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

  if (showForm) {
    return (
      <PessoaForm
        pessoa={editingPessoa}
        onSave={handleSavePessoa}
        onCancel={() => {
          setShowForm(false);
          setEditingPessoa(null);
        }}
      />
    );
  }

  if (selectedPessoa) {
    return (
      <PessoaDetails
        pessoa={selectedPessoa}
        onEdit={() => handleEditPessoa(selectedPessoa)}
        onDelete={() => handleDeletePessoa(selectedPessoa)}
        onBack={() => setSelectedPessoa(null)}
      />
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando pessoas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Pessoas</h1>
          <p className="text-gray-600 mt-2">Gerenciar cadastro de pessoas</p>
        </div>
        <div className="flex gap-4 items-center">
          <ViewToggle view={viewMode} onViewChange={setViewMode} />
          <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Cadastrar Pessoa
          </Button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder="Buscar por nome, CPF, email ou ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPessoas.map(renderPessoaCard)}
        </div>
      ) : (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">ID</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>CPF</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Telefone</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>CNH</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPessoas.map((pessoa) => (
                <TableRow 
                  key={pessoa.id}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => setSelectedPessoa(pessoa)}
                >
                  <TableCell className="font-medium">{pessoa.id}</TableCell>
                  <TableCell className="font-medium">{pessoa.nome}</TableCell>
                  <TableCell>{pessoa.cpf}</TableCell>
                  <TableCell>{pessoa.email}</TableCell>
                  <TableCell>{pessoa.telefone}</TableCell>
                  <TableCell>{pessoa.tipoPessoa}</TableCell>
                  <TableCell>{pessoa.categoriaCnh}</TableCell>
                  <TableCell>
                    <Badge variant={pessoa.ativo ? "default" : "secondary"}>
                      {pessoa.ativo ? "Ativo" : "Inativo"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditPessoa(pessoa);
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
                          handleDeletePessoa(pessoa);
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

      {filteredPessoas.length === 0 && !loading && (
        <div className="text-center py-12">
          <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm ? "Nenhuma pessoa encontrada" : "Nenhuma pessoa cadastrada"}
          </h3>
          <p className="text-gray-600 mb-4">
            {searchTerm 
              ? "Tente buscar com outros termos" 
              : "Comece cadastrando uma nova pessoa"
            }
          </p>
          {!searchTerm && (
            <Button onClick={() => setShowForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Cadastrar Primeira Pessoa
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default Pessoas;
