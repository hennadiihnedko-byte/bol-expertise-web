import { signInWithEmailAndPassword, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, FacebookAuthProvider } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Logo } from "./Logo";
import { auth } from "@/lib/firebase";
import { useToast } from "@/components/ui/use-toast";
import { useNavigate } from "react-router-dom";
import { getDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface AuthCardProps {
  mode: 'login' | 'register';
  onToggleMode: () => void;
  onForgotPassword?: () => void;
  onLogin?: () => void;
}

export const AuthCard = ({ mode, onToggleMode, onForgotPassword, onLogin }: AuthCardProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const isLogin = mode === 'login';

  const handleSubmit = async () => {
    try {
      setIsLoading(true);
      
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        if (onLogin) {
          onLogin();
        }
      } else {
        // Registration logic
        await createUserWithEmailAndPassword(auth, email, password);
        toast({
          title: "Account aangemaakt",
          description: "Je account is succesvol aangemaakt. Je bent nu ingelogd.",
        });
        // Navigate to appointment page after successful registration
        navigate('/service-select');
      }
    } catch (error: any) {
      let errorMessage = isLogin 
        ? "Er is een fout opgetreden bij het inloggen."
        : "Er is een fout opgetreden bij het registreren.";
      
      switch (error.code) {
        case 'auth/invalid-email':
          errorMessage = "Ongeldig e-mailadres.";
          break;
        case 'auth/user-disabled':
          errorMessage = "Dit account is uitgeschakeld.";
          break;
        case 'auth/user-not-found':
          errorMessage = "Geen account gevonden met dit e-mailadres.";
          break;
        case 'auth/wrong-password':
          errorMessage = "Ongeldig wachtwoord.";
          break;
        case 'auth/email-already-in-use':
          errorMessage = "Dit e-mailadres is al in gebruik.";
          break;
        case 'auth/weak-password':
          errorMessage = "Het wachtwoord moet minimaal 6 tekens lang zijn.";
          break;
        case 'auth/operation-not-allowed':
          errorMessage = "E-mail/wachtwoord accounts zijn niet ingeschakeld.";
          break;
        default:
          errorMessage = error.message;
      }
      
      toast({
        variant: "destructive",
        title: isLogin ? "Inloggen mislukt" : "Registreren mislukt",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      // Check if user data exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', result.user.uid));
      
      if (userDoc.exists()) {
        if (onLogin) {
          onLogin();
        }
        
        toast({
          title: "Succesvol ingelogd",
          description: "Je bent succesvol ingelogd met Google.",
        });
        
        // Navigate to dashboard if user data exists
        navigate('/dashboard');
      } else {
        // Navigate to appointment page if no user data exists
        navigate('/service-select');
      }
    } catch (error: any) {
      let errorMessage = "Er is een fout opgetreden bij het inloggen met Google.";
      
      switch (error.code) {
        case 'auth/popup-closed-by-user':
          errorMessage = "Het inlogvenster is gesloten voordat het inloggen was voltooid.";
          break;
        case 'auth/popup-blocked':
          errorMessage = "Het inlogvenster is geblokkeerd door de browser.";
          break;
        case 'auth/cancelled-popup-request':
          errorMessage = "Het inlogvenster is geannuleerd.";
          break;
        case 'auth/account-exists-with-different-credential':
          errorMessage = "Er bestaat al een account met dit e-mailadres.";
          break;
        default:
          errorMessage = error.message;
      }
      
      toast({
        variant: "destructive",
        title: "Inloggen mislukt",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFacebookSignIn = async () => {
    try {
      setIsLoading(true);
      const provider = new FacebookAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      // Check if user data exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', result.user.uid));
      
      if (userDoc.exists()) {
        if (onLogin) {
          onLogin();
        }
        
        toast({
          title: "Succesvol ingelogd",
          description: "Je bent succesvol ingelogd met Facebook.",
        });
        
        // Navigate to dashboard if user data exists
        navigate('/dashboard');
      } else {
        // Navigate to appointment page if no user data exists
        navigate('/service-select');
      }
    } catch (error: any) {
      let errorMessage = "Er is een fout opgetreden bij het inloggen met Facebook.";
      
      switch (error.code) {
        case 'auth/popup-closed-by-user':
          errorMessage = "Het inlogvenster is gesloten voordat het inloggen was voltooid.";
          break;
        case 'auth/popup-blocked':
          errorMessage = "Het inlogvenster is geblokkeerd door de browser.";
          break;
        case 'auth/cancelled-popup-request':
          errorMessage = "Het inlogvenster is geannuleerd.";
          break;
        case 'auth/account-exists-with-different-credential':
          errorMessage = "Er bestaat al een account met dit e-mailadres.";
          break;
        default:
          errorMessage = error.message;
      }
      
      toast({
        variant: "destructive",
        title: "Inloggen mislukt",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col justify-start sm:justify-center items-center p-4 sm:p-0 gap-6 sm:gap-10 w-full max-w-[512px] min-h-screen sm:min-h-0 h-auto sm:h-[804px] relative sm:absolute left-1/2 -translate-x-1/2 top-0 sm:top-1/2 sm:-translate-y-1/2 overflow-y-auto">
      {/* Logo */}
      <div className="pt-4 sm:pt-0 hidden sm:block">
        <Logo />
      </div>

      {/* Card */}
      <div className="flex flex-col items-start p-4 sm:p-6 md:p-10 px-4 sm:px-8 md:px-16 gap-6 sm:gap-8 w-full max-w-[512px] h-auto sm:h-[610px] bg-white shadow-sm rounded-3xl flex-none order-1 self-stretch flex-grow-0">
        {/* Header */}
        <div className="flex flex-col justify-center items-center p-0 gap-3 w-full max-w-[384px] h-auto sm:h-16 flex-none order-0 self-stretch flex-grow-0">
          <h1 className="w-full h-auto sm:h-8 font-inter font-bold text-xl sm:text-2xl leading-8 text-center text-zinc-950">
            {isLogin ? "Welcome bij Bol Expertise" : "Account aanmaken"}
          </h1>
          <p className="w-full h-auto sm:h-5 font-inter text-sm leading-5 text-center text-zinc-500">
            {isLogin 
              ? "Log in of maak een account aan om door te gaan"
              : "Maak een account aan om door te gaan"}
          </p>
        </div>

        {/* Social Buttons */}
        <div className="flex flex-col items-start p-0 gap-4 w-full max-w-[384px] h-auto sm:h-24 flex-none order-1 self-stretch flex-grow-0">
          <Button 
            variant="outline" 
            className="flex flex-row justify-center items-center p-2 gap-2 w-full h-10 bg-white border border-zinc-200 rounded-md font-inter font-medium text-sm leading-5 text-zinc-950"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
          >
            <img src="/Google.svg" alt="Google" className="w-4 h-4" />
            {isLoading 
              ? "Bezig met inloggen..." 
              : (isLogin ? "Inloggen met Google" : "Aanmelden met Google")}
          </Button>
          
          <Button 
            variant="outline" 
            className="flex flex-row justify-center items-center p-2 gap-2 w-full h-10 bg-white border border-zinc-200 rounded-md font-inter font-medium text-sm leading-5 text-zinc-950"
            onClick={handleFacebookSignIn}
            disabled={isLoading}
          >
            <img src="/Facebook.svg" alt="Facebook" className="w-4 h-4" />
            {isLoading 
              ? "Bezig met inloggen..." 
              : (isLogin ? "Inloggen met Facebook" : "Aanmelden met Facebook")}
          </Button>
        </div>

        {/* Separator */}
        <div className="flex flex-col items-start p-[10px_0px] gap-[10px] w-full max-w-[384px] h-[20px] flex-none order-2 self-stretch flex-grow-0 isolate relative">
          <div className="w-full h-0 border border-zinc-200 flex-none order-0 self-stretch flex-grow-0" />
          <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 bg-white px-2">
            <span className="font-inter text-xs leading-none text-zinc-500">
              Of ga verder met
            </span>
          </div>
        </div>

        {/* Form */}
        <div className="flex flex-col justify-center items-center p-0 gap-6 w-full max-w-[384px] h-auto sm:h-[254px] flex-none order-3 self-stretch flex-grow-0">
          {/* Email Input */}
          <div className="flex flex-col items-start p-0 gap-2 w-full h-auto sm:h-[62px] flex-none self-stretch flex-grow-0">
            <Label className="w-full h-3.5 font-inter font-medium text-sm leading-none text-zinc-950">
              E-mailadres
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="Voer je e-mailadres in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 px-3 py-2 bg-white border border-zinc-200 rounded-md font-inter text-sm leading-5 text-zinc-950"
            />
          </div>

          {/* Password Input */}
          <div className="flex flex-col items-start p-0 gap-2 w-full h-auto sm:h-[62px] flex-none self-stretch flex-grow-0">
            <div className="flex items-center justify-between w-full h-3.5">
              <Label className="font-inter font-medium text-sm leading-none text-zinc-950">
                Wachtwoord
              </Label>
              {isLogin && (
                <Button 
                  variant="link" 
                  size="sm" 
                  className="h-3.5 font-inter text-sm leading-none text-zinc-950 underline"
                  onClick={onForgotPassword}
                >
                  Wachtwoord vergeten?
                </Button>
              )}
            </div>
            <div className="relative w-full h-10">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder={isLogin ? "Voer je wachtwoord in" : "Kies een wachtwoord"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-10 px-3 py-2 bg-white border border-zinc-200 rounded-md font-inter text-sm leading-5 text-zinc-950"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-1/2 -translate-y-1/2 w-13 h-13 flex items-center justify-center"
                onClick={() => setShowPassword(!showPassword)}
              >
                <img 
                  src={showPassword ? "/eye-cross.svg" : "/eye.svg"} 
                  alt={showPassword ? "Hide password" : "Show password"} 
                  className="w-10 h-10"
                />
              </Button>
            </div>
          </div>

          {/* Submit Button */}
          <Button 
            className="flex flex-row justify-center items-center p-2 gap-2 w-full h-11 bg-indigo-700 rounded-md font-inter font-medium text-sm leading-5 text-white"
            size="lg"
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading 
              ? (isLogin ? "Bezig met inloggen..." : "Bezig met registreren...") 
              : (isLogin ? "Inloggen" : "Registreren")}
          </Button>
        </div>

        {/* Toggle Mode */}
        <div className="flex flex-row justify-center items-center p-0 pb-4 sm:pb-20 gap-2.5 w-full max-w-[384px] h-auto sm:h-3.5 flex-none order-3 flex-grow-0 -mt-2 sm:-mt-7">
          <span className="font-inter text-sm leading-none text-center text-zinc-950">
            {isLogin ? "Heb je nog geen account?" : "Heb je al een account?"}{" "}
            <Button variant="link" size="sm" className="h-auto p-0 font-inter text-sm leading-none text-zinc-950 underline" onClick={onToggleMode}>
              {isLogin ? "Account aanmaken" : "Inloggen"}
            </Button>
          </span>
        </div>
      </div>

      {/* Copyright */}
      <div className="flex flex-col items-center p-0 gap-1 w-full max-w-[512px] h-auto sm:h-11 flex-none order-2 self-stretch flex-grow-0">
        <div className="w-full h-auto sm:h-5 font-inter text-sm leading-5 text-center text-zinc-500">
          © 2025 Bol Expertise. Alle rechten voorbehouden.
        </div>
        <div className="w-full h-auto sm:h-5 font-inter text-sm leading-5 text-center text-zinc-500 flex flex-wrap justify-center items-center gap-1">
          <span>By clicking continue, you agree to our</span>
          <Button 
            variant="link" 
            size="sm" 
            className="h-auto p-0 font-inter text-sm leading-5 text-zinc-500 underline"
            onClick={() => navigate('/terms')}
          >
            Terms of Service
          </Button>
          <span>and</span>
          <Button 
            variant="link" 
            size="sm" 
            className="h-auto p-0 font-inter text-sm leading-5 text-zinc-500 underline"
            onClick={() => navigate('/privacy')}
          >
            Privacy Policy
          </Button>
        </div>
      </div>
    </div>
  );
};