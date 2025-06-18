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
        <div className="text-center text-xs text-muted-foreground mt-8">
          <div className="mb-2">© 2025 Bol Expertise. Alle rechten voorbehouden.</div>
          <div className="flex justify-center gap-4">
            <Button 
              variant="link"
              onClick={() => navigate('/terms')}
              className="text-primary hover:underline p-0 h-auto"
            >
              Terms of Service
            </Button>
            <Button 
              variant="link"
              onClick={() => navigate('/privacy')}
              className="text-primary hover:underline p-0 h-auto"
            >
              Privacy Policy
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login; 