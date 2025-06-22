
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const navigate = useNavigate();

  const handleLogin = () => {
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="text-center space-y-8 p-8">
        <div className="space-y-4">
          <h1 className="text-4xl font-bold text-gray-900">Sistema de Gestão</h1>
          <p className="text-xl text-gray-600">Gerenciamento de Pessoas e Veículos</p>
        </div>
        
        <Button 
          onClick={handleLogin}
          size="lg"
          className="px-8 py-3 text-lg font-semibold bg-blue-600 hover:bg-blue-700 transition-colors"
        >
          Entrar
        </Button>
      </div>
    </div>
  );
};

export default Index;