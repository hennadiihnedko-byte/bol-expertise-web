import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Logo } from "./Logo";
import { auth } from "@/lib/firebase";
import { sendPasswordResetEmail } from "firebase/auth";
import { useToast } from "@/components/ui/use-toast";

interface ForgotPasswordCardProps {
  onBack: () => void;
  onSuccess: (email: string) => void;
}

export const ForgotPasswordCard = ({ onBack, onSuccess }: ForgotPasswordCardProps) => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!email) {
      setError("Vul je e-mailadres in");
      return;
    }

    try {
      setIsLoading(true);
      // Configure actionCodeSettings based on environment
      const actionCodeSettings = {
        // Use the current origin (localhost or production domain)
        url: window.location.origin + '/reset-password',
        // Set to false to handle the reset in the web app
        handleCodeInApp: false
      };
      
      await sendPasswordResetEmail(auth, email, actionCodeSettings);
      
      toast({
        title: "Resetlink verstuurd",
        description: "Er is een resetlink naar je e-mailadres verstuurd.",
      });
      
      onSuccess(email);
    } catch (error: any) {
      let errorMessage = "Er is een fout opgetreden bij het versturen van de resetlink.";
      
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
        case 'auth/missing-android-pkg-name':
        case 'auth/missing-ios-bundle-id':
          // These errors can be ignored as we're not using mobile apps
          break;
        default:
          console.error('Password reset error:', error);
          errorMessage = error.message;
      }
      
      setError(errorMessage);
      toast({
        variant: "destructive",
        title: "Fout",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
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
          <div className="flex flex-col items-start p-0 gap-6 sm:gap-8 w-full sm:w-[402px] h-auto sm:h-[242px] flex-none order-1 flex-grow-0">
            {/* Title and Description */}
            <div className="flex flex-col items-start p-0 gap-2 w-full sm:w-[402px] h-auto sm:h-[80px] flex-none order-0 self-stretch flex-grow-0">
              <h1 className="w-full sm:w-[402px] h-auto sm:h-8 font-inter font-bold text-xl sm:text-2xl leading-8 text-zinc-950">
                Wachtwoord vergeten
              </h1>
              <p className="w-full sm:w-[402px] h-auto sm:h-10 font-inter text-sm leading-5 text-zinc-500">
                Vul je e-mailadres in en we sturen je een link om je wachtwoord te resetten.
              </p>
            </div>

            {/* Input */}
            <div className="flex flex-col items-start p-0 gap-2 w-full sm:w-[384px] h-auto sm:h-[62px] flex-none self-stretch flex-grow-0">
              <Label className="w-full sm:w-[384px] h-3.5 font-inter font-medium text-sm leading-none text-zinc-950">
                E-mailadres
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Voer je e-mailadres in"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                className={`w-full sm:w-[384px] h-10 px-3 py-2 bg-white border ${error ? 'border-red-500' : 'border-zinc-200'} rounded-md font-inter text-sm leading-5 text-zinc-950`}
              />
              {error && (
                <p className="text-red-500 text-sm -mt-1">{error}</p>
              )}
            </div>

            {/* Submit Button */}
            <Button 
              className="flex flex-row justify-center items-center px-8 py-2 gap-2 w-full sm:w-[384px] h-11 bg-indigo-700 rounded-md font-inter font-medium text-sm leading-5 text-white"
              size="lg"
              onClick={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? "Bezig met versturen..." : "Resetlink versturen"}
            </Button>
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