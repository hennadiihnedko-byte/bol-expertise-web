import { useNavigate } from "react-router-dom";
import { AuthCard } from "@/components/AuthCard";
import { Button } from "@/components/ui/button";

const Login = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <AuthCard 
          mode="login"
          onToggleMode={() => navigate('/signup')}
          onForgotPassword={() => navigate('/forgot-password')}
          onLogin={() => navigate('/dashboard')}
        />
      </div>
    </div>
  );
};

export default Login; 