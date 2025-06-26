
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Eye, EyeOff, LogIn, AlertCircle, Smartphone, Car, BarChart3, Shield, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { apiService } from "@/services/apiService";
import { authService } from "@/services/authService";
import { ThemeToggle } from "@/components/ThemeToggle";
import { usePWAInstall } from "@/hooks/usePWAInstall";

const Login = () => {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [manterConectado, setManterConectado] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loginError, setLoginError] = useState("");
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isInstallable, installPWA } = usePWAInstall();

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!email) {
      newErrors.email = "Email é obrigatório";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Email inválido";
    }
    if (!senha) {
      newErrors.senha = "Senha é obrigatória";
    } else if (senha.length < 6) {
      newErrors.senha = "Senha deve ter pelo menos 6 caracteres";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    if (!validateForm()) return;

    setLoading(true);
    try {
      const response = await apiService.login(email, senha);

      // Buscar dados completos do usuário
      const userData = await apiService.buscarPessoa('email', email);
      const user = Array.isArray(userData) ? userData[0] : userData;
      
      authService.setCurrentUser(user);
      
      if (manterConectado) {
        authService.setRememberMe(true);
      }

      toast({
        title: "Login realizado com sucesso",
        description: `Bem-vindo(a), ${user.nome}!`
      });

      // Verificar se é administrador ou usuário comum
      if (user.tipoPessoa === 'administrador') {
        navigate('/home');
      } else {
        navigate('/usuario');
      }
    } catch (error) {
      setLoginError("Email ou senha incorretos");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700 flex items-center justify-center p-4">
      {/* Theme Toggle */}
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>

      {/* PWA Install Button */}
      {isInstallable && (
        <div className="absolute top-4 left-4 z-10">
          <button
            onClick={installPWA}
            className="pwa-install-button"
            title="Instalar aplicativo"
          >
            <Smartphone className="h-4 w-4" />
            Instalar App
          </button>
        </div>
      )}

      <div className="w-full max-w-6xl mx-auto">
        <Card className="overflow-hidden bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm border-0 shadow-2xl">
          <div className="grid lg:grid-cols-2 min-h-[600px]">
            {/* Left Section - Welcome */}
            <div className="bg-gradient-to-br from-blue-600 to-blue-800 dark:from-blue-800 dark:to-blue-900 p-8 lg:p-12 flex flex-col justify-center text-white relative overflow-hidden">
              {/* Background Pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-10 left-10 w-32 h-32 border border-white/20 rounded-lg transform rotate-45"></div>
                <div className="absolute bottom-20 right-10 w-24 h-24 border border-white/20 rounded-lg transform -rotate-12"></div>
                <div className="absolute top-1/2 left-1/4 w-16 h-16 border border-white/20 rounded-lg transform rotate-12"></div>
              </div>

              <div className="relative z-10">
                {/* Logo */}
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                    <Car className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold">MobFleet</h1>
                    <p className="text-blue-100 text-sm">Sistema de Gestão</p>
                  </div>
                </div>

                {/* Welcome Message */}
                <div className="mb-8">
                  <h2 className="text-4xl lg:text-5xl font-bold mb-4 leading-tight">
                    Olá,<br />
                    Bem-vindo!
                  </h2>
                  <p className="text-blue-100 text-lg leading-relaxed">
                    Gerencie sua frota de veículos de forma inteligente e eficiente. 
                    Controle deslocamentos, monitore usuários e tenha relatórios completos.
                  </p>
                </div>

                {/* Features */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                      <BarChart3 className="h-4 w-4" />
                    </div>
                    <span className="text-blue-50">Relatórios em tempo real</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                      <Shield className="h-4 w-4" />
                    </div>
                    <span className="text-blue-50">Controle de segurança avançado</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                      <Users className="h-4 w-4" />
                    </div>
                    <span className="text-blue-50">Gestão completa de usuários</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Section - Login Form */}
            <div className="p-8 lg:p-12 flex flex-col justify-center">
              <div className="w-full max-w-sm mx-auto">
                <div className="mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    Fazer Login
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Entre com suas credenciais para acessar o sistema
                  </p>
                </div>

                {loginError && (
                  <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-red-800 dark:text-red-400 font-medium">Erro no login</p>
                      <p className="text-sm text-red-700 dark:text-red-300">{loginError}</p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-gray-700 dark:text-gray-300 font-medium">
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="seu@email.com"
                      className={`h-12 ${errors.email ? "border-red-500 dark:border-red-400" : "border-gray-300 dark:border-gray-600"} bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 dark:focus:border-blue-400`}
                    />
                    {errors.email && <p className="text-sm text-red-500 dark:text-red-400">{errors.email}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="senha" className="text-gray-700 dark:text-gray-300 font-medium">
                      Senha
                    </Label>
                    <div className="relative">
                      <Input
                        id="senha"
                        type={showPassword ? "text" : "password"}
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        placeholder="Digite sua senha"
                        className={`h-12 pr-12 ${errors.senha ? "border-red-500 dark:border-red-400" : "border-gray-300 dark:border-gray-600"} bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 dark:focus:border-blue-400`}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent dark:hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                        ) : (
                          <Eye className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                        )}
                      </Button>
                    </div>
                    {errors.senha && <p className="text-sm text-red-500 dark:text-red-400">{errors.senha}</p>}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="manterConectado"
                        checked={manterConectado}
                        onCheckedChange={(checked) => setManterConectado(checked as boolean)}
                      />
                      <Label htmlFor="manterConectado" className="text-sm text-gray-600 dark:text-gray-400">
                        Lembrar-me
                      </Label>
                    </div>
                    <button
                      type="button"
                      className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
                    >
                      Esqueceu a senha?
                    </button>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-12 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800 text-white font-medium text-base"
                    disabled={loading}
                  >
                    {loading ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    ) : (
                      <LogIn className="h-5 w-5 mr-2" />
                    )}
                    Entrar
                  </Button>
                </form>

                <div className="mt-8 text-center">
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    Não tem uma conta?{" "}
                    <button className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium">
                      Fale com o administrador
                    </button>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Login;
