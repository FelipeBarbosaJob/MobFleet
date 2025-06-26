import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LogOut, Plus, CheckCircle, History, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { authService } from "@/services/authService";
import { apiService } from "@/services/apiService";
import { Deslocamento } from "@/types";
import IniciarDeslocamentoDialog from "@/components/IniciarDeslocamentoDialog";
import { FinalizarDeslocamentoDialog } from "@/components/FinalizarDeslocamentoDialog";
import { ThemeToggle } from "@/components/ThemeToggle";

const Usuario = () => {
  const [user, setUser] = useState<any>(null);
  const [deslocamentos, setDeslocamentos] = useState<Deslocamento[]>([]);
  const [showIniciarDialog, setShowIniciarDialog] = useState(false);
  const [finalizarDeslocamento, setFinalizarDeslocamento] = useState<Deslocamento | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    setUser(currentUser);
    loadUserDeslocamentos();
  }, [navigate]);

  const loadUserDeslocamentos = async () => {
    try {
      setLoading(true);
      const currentUser = authService.getCurrentUser();
      if (currentUser) {
        const response = await apiService.buscarDeslocamentosFiltrados({
          nomePessoa: currentUser.nome
        });
        setDeslocamentos(response);
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao carregar seus deslocamentos",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    authService.clearToken();
    toast({
      title: "Logout realizado",
      description: "Você foi desconectado do sistema",
    });
    navigate('/login');
  };

  const handleIniciarDeslocamento = async (data: any) => {
    try {
      await apiService.createDeslocamento({
        ...data,
        idPessoa: user.id
      });
      toast({
        title: "Deslocamento iniciado",
        description: "Seu deslocamento foi iniciado com sucesso",
      });
      setShowIniciarDialog(false);
      loadUserDeslocamentos();
    } catch (error) {
      console.error("Erro ao iniciar deslocamento:", error);
      
      // Handle specific error messages
      if (error instanceof Error) {
        let errorMessage = "Erro ao iniciar deslocamento";
        
        if (error.message.includes("já possui um deslocamento em andamento")) {
          if (error.message.includes("pessoa")) {
            errorMessage = "Você já possui um deslocamento em andamento";
          } else if (error.message.includes("veículo")) {
            errorMessage = "Este veículo já está sendo utilizado em outro deslocamento";
          }
        } else {
          errorMessage = error.message;
        }

        toast({
          title: "Erro",
          description: errorMessage,
          variant: "destructive"
        });
      } else {
        toast({
          title: "Erro",
          description: "Erro ao iniciar deslocamento",
          variant: "destructive"
        });
      }
      
      // Re-throw error so the dialog can handle field-specific errors
      throw error;
    }
  };

  const handleFinalizarDeslocamento = async (id: number, data: any) => {
    try {
      await apiService.finalizarDeslocamento(id, data);
      toast({
        title: "Deslocamento finalizado",
        description: "Seu deslocamento foi finalizado com sucesso",
      });
      setFinalizarDeslocamento(null);
      loadUserDeslocamentos();
    } catch (error) {
      console.error("Erro ao finalizar deslocamento:", error);
      
      let errorMessage = "Erro ao finalizar deslocamento";
      if (error instanceof Error) {
        errorMessage = error.message;
      }

      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive"
      });
      
      // Re-throw error so the dialog can handle field-specific errors
      throw error;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  const deslocamentoAtivo = deslocamentos.find(d => !d.dataHoraFinal);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <User className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                  Bem-vindo(a), {user?.nome}
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  {user?.tipoPessoa ? `${user.tipoPessoa.charAt(0).toUpperCase() + user.tipoPessoa.slice(1)}` : 'Usuário'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Ações */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Ações Rápidas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {!deslocamentoAtivo ? (
                  <Button 
                    onClick={() => setShowIniciarDialog(true)}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Iniciar Deslocamento
                  </Button>
                ) : (
                  <Button 
                    onClick={() => setFinalizarDeslocamento(deslocamentoAtivo)}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Finalizar Deslocamento
                  </Button>
                )}
              </CardContent>
            </Card>

            {deslocamentoAtivo && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Deslocamento Ativo</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="text-sm"><strong>Veículo:</strong> {deslocamentoAtivo.placaVeiculo}</p>
                    <p className="text-sm"><strong>KM Inicial:</strong> {deslocamentoAtivo.kmInicial}</p>
                    <p className="text-sm"><strong>Início:</strong> {new Date(deslocamentoAtivo.dataHoraInicial).toLocaleString()}</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Histórico */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <History className="h-5 w-5 text-blue-600" />
                  <CardTitle>Meu Histórico de Deslocamentos</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {deslocamentos.length === 0 ? (
                  <div className="text-center py-8">
                    <History className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">Nenhum deslocamento encontrado</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {deslocamentos.map((deslocamento) => (
                      <div key={deslocamento.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-semibold">Deslocamento #{deslocamento.id}</h3>
                          <Badge variant={deslocamento.dataHoraFinal ? "default" : "secondary"}>
                            {deslocamento.dataHoraFinal ? "Concluído" : "Em andamento"}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                          <p><strong>Veículo:</strong> {deslocamento.placaVeiculo} - {deslocamento.modeloVeiculo}</p>
                          <p><strong>KM Inicial:</strong> {deslocamento.kmInicial}</p>
                          {deslocamento.kmFinal && (
                            <p><strong>KM Final:</strong> {deslocamento.kmFinal}</p>
                          )}
                          {deslocamento.deslocamentoKM && (
                            <p><strong>Distância:</strong> {deslocamento.deslocamentoKM} km</p>
                          )}
                          <p><strong>Início:</strong> {new Date(deslocamento.dataHoraInicial).toLocaleString()}</p>
                          {deslocamento.dataHoraFinal && (
                            <p><strong>Fim:</strong> {new Date(deslocamento.dataHoraFinal).toLocaleString()}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {showIniciarDialog && (
        <IniciarDeslocamentoDialog
          open={showIniciarDialog}
          onOpenChange={setShowIniciarDialog}
          onIniciar={handleIniciarDeslocamento}
        />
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

export default Usuario;