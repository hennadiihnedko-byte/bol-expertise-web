import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";
import { auth } from "@/lib/firebase";
import { sendPasswordResetEmail } from "firebase/auth";
import { useToast } from "@/components/ui/use-toast";
import { useState } from "react";

interface PasswordResetSuccessCardProps {
  onBack: () => void;
  onToLogin: () => void;
  onResend: () => void;
  email: string;
}

export const PasswordResetSuccessCard = ({ onBack, onToLogin, onResend, email }: PasswordResetSuccessCardProps) => {
  const [isResending, setIsResending] = useState(false);
  const { toast } = useToast();

  const handleResend = async () => {
    try {
      setIsResending(true);
      await sendPasswordResetEmail(auth, email);
      toast({
        title: "Resetlink opnieuw verstuurd",
        description: "Er is een nieuwe resetlink naar je e-mailadres verstuurd.",
      });
      onResend();
    } catch (error: any) {
      let errorMessage = "Er is een fout opgetreden bij het opnieuw versturen van de resetlink.";
      
      switch (error.code) {
        case 'auth/invalid-email':
          errorMessage = "Ongeldig e-mailadres.";
          break;
        case 'auth/user-not-found':
          errorMessage = "Geen account gevonden met dit e-mailadres.";
          break;
        case 'auth/too-many-requests':
          errorMessage = "Te veel pogingen. Probeer het later opnieuw.";
          break;
        default:
          errorMessage = error.message;
      }
      
      toast({
        variant: "destructive",
        title: "Fout",
        description: errorMessage,
      });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="flex flex-col justify-start sm:justify-center items-center p-4 sm:p-0 gap-6 sm:gap-10 w-full sm:w-[512px] min-h-screen sm:min-h-0 h-auto sm:h-[552px] relative sm:absolute left-1/2 -translate-x-1/2 top-0 sm:top-1/2 sm:-translate-y-1/2 overflow-y-auto">
      {/* Logo */}
      <div className="pt-4 sm:pt-0">
        <Logo />
      </div>

      {/* Card */}
      <div className="flex flex-col items-start p-4 sm:p-10 px-4 sm:px-16 gap-6 sm:gap-8 w-full sm:w-[512px] h-auto sm:h-[394px] bg-white shadow-sm rounded-3xl flex-none order-1 self-stretch flex-grow-0">
        <div className="flex flex-col justify-center items-start p-0 gap-6 sm:gap-8 w-full sm:w-[402px] h-auto sm:h-[314px] flex-none order-0 self-stretch flex-grow-0">
          {/* Back Button */}
          <Button 
            variant="ghost" 
            onClick={onBack} 
            className="flex flex-row justify-center items-center p-2 gap-2 w-10 h-10 bg-zinc-100 rounded-md"
          >
            <img 
              src="/arrow_left.svg" 
              alt="arrow_left" 
              className="w-90 h-90"
            />
          </Button>

          {/* Content */}
          <div className="flex flex-col justify-center items-start p-0 gap-6 sm:gap-8 w-full sm:w-[402px] h-auto sm:h-[242px] flex-none order-1 flex-grow-0">
            {/* Title and Description */}
            <div className="flex flex-col items-start p-0 gap-2 w-full sm:w-[402px] h-auto sm:h-[80px] flex-none order-0 self-stretch flex-grow-0">
              <h1 className="w-full sm:w-[402px] h-auto sm:h-8 font-inter font-bold text-xl sm:text-2xl leading-8 text-zinc-950">
                Check je e-mail
              </h1>
              <p className="w-full sm:w-[402px] h-auto sm:h-10 font-inter text-sm leading-5 text-zinc-500">
                Als je een account hebt, ontvang je binnenkort een e-mail met een link om je wachtwoord te resetten.
              </p>
            </div>

            <div className="flex flex-col items-start gap-6 sm:gap-8 w-full">
              {/* Resend Link */}
              <div className="flex items-center gap-1">
                <span className="font-inter text-sm leading-none text-red-600">
                  Niet ontvangen?
                </span>
                <button 
                  onClick={handleResend}
                  disabled={isResending}
                  className="font-inter text-sm leading-none text-red-600 underline disabled:opacity-50"
                >
                  {isResending ? "Bezig met versturen..." : "Stuur opnieuw"}
                </button>
              </div>

              {/* Submit Button */}
              <Button 
                className="flex flex-row justify-center items-center px-8 py-2 gap-2 w-full sm:w-[402px] h-11 bg-indigo-700 rounded-md font-inter font-medium text-sm leading-5 text-white"
                size="lg"
                onClick={onToLogin}
              >
                Terug naar inloggen
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="w-full sm:w-[512px] h-5 font-inter text-sm leading-5 text-center text-zinc-500 flex-none order-2 flex-grow-0">
        © 2025 Bol Expertise. Alle rechten voorbehouden.
      </div>
    </div>
  );
}; 