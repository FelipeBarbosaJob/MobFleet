import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
import { User, Deslocamento } from "@/types";
import { HistoricoDeslocamentos } from "./HistoricoDeslocamentos";
import { apiService } from "@/services/apiService";

interface PessoaDetailsProps {
  pessoa: User;
  onEdit: () => void;
  onDelete: () => void;
  onBack: () => void;
}

export function PessoaDetails({ pessoa, onEdit, onDelete, onBack }: PessoaDetailsProps) {
  const [historicoDeslocamentos, setHistoricoDeslocamentos] = useState<Deslocamento[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistorico();
  }, [pessoa.id]);

  const loadHistorico = async () => {
    try {
      setLoading(true);
      const historico = await apiService.getHistoricoDeslocamentosPessoa(pessoa.id);
      setHistoricoDeslocamentos(historico);
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Detalhes da Pessoa</h1>
            <p className="text-gray-600 mt-2">Informações completas do cadastro</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button onClick={onEdit} className="bg-blue-600 hover:bg-blue-700">
            <Edit className="h-4 w-4 mr-2" />
            Editar
          </Button>
          <Button 
            onClick={onDelete} 
            variant="outline" 
            className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Excluir
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Dados Pessoais</CardTitle>
              <Badge variant={pessoa.ativo ? "default" : "secondary"}>
                {pessoa.ativo ? "Ativo" : "Inativo"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-500">Nome</label>
              <p className="text-lg font-semibold text-gray-900">{pessoa.nome}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500">CPF</label>
              <p className="text-gray-900">{pessoa.cpf}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500">Email</label>
              <p className="text-gray-900">{pessoa.email}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500">Telefone</label>
              <p className="text-gray-900">{pessoa.telefone}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Informações Profissionais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-500">Tipo de Pessoa</label>
              <p className="text-lg font-semibold text-gray-900 capitalize">{pessoa.tipoPessoa}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500">Categoria CNH</label>
              <p className="text-gray-900">{pessoa.categoriaCnh}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500">ID do Sistema</label>
              <p className="text-gray-900 font-mono text-sm">{pessoa.id}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-500">Status</label>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${pessoa.ativo ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                <p className="text-gray-900">{pessoa.ativo ? "Ativo no sistema" : "Inativo no sistema"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        {loading ? (
          <Card>
            <CardContent className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2">Carregando histórico...</span>
            </CardContent>
          </Card>
        ) : (
          <HistoricoDeslocamentos 
            deslocamentos={historicoDeslocamentos}
            titulo={`Histórico de Deslocamentos - ${pessoa.nome}`}
            showVeiculo={true}
          />
        )}
      </div>
    </div>
  );
}