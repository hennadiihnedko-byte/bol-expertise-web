import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { auth } from "@/lib/firebase";
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";
import { useToast } from "@/components/ui/use-toast";

const PasswordReset = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const validatePassword = (password: string) => {
    const hasMinLength = password.length >= 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (!hasMinLength) return "Wachtwoord moet minimaal 8 tekens lang zijn";
    if (!hasUpperCase || !hasLowerCase) return "Wachtwoord moet hoofdletters en kleine letters bevatten";
    if (!hasNumbers) return "Wachtwoord moet cijfers bevatten";
    if (!hasSpecialChar) return "Wachtwoord moet speciale tekens bevatten";
    return "";
  };

  const handleSubmit = async () => {
    setError("");
    
    // Validate inputs
    if (!oldPassword || !newPassword || !confirmPassword) {
      setError("Vul alle velden in");
      return;
    }

    // Validate new password
    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    // Check if passwords match
    if (newPassword !== confirmPassword) {
      setError("Wachtwoorden komen niet overeen");
      return;
    }

    try {
      setIsLoading(true);
      const user = auth.currentUser;
      
      if (!user || !user.email) {
        throw new Error("Geen gebruiker gevonden");
      }

      // Reauthenticate user
      const credential = EmailAuthProvider.credential(user.email, oldPassword);
      await reauthenticateWithCredential(user, credential);

      // Update password
      await updatePassword(user, newPassword);

      toast({
        title: "Wachtwoord gewijzigd",
        description: "Je wachtwoord is succesvol gewijzigd. Je wordt uitgelogd.",
      });

      // Sign out and redirect to login
      await auth.signOut();
      navigate("/login");
    } catch (error: any) {
      let errorMessage = "Er is een fout opgetreden bij het wijzigen van je wachtwoord.";
      
      switch (error.code) {
        case 'auth/wrong-password':
          errorMessage = "Oud wachtwoord is incorrect";
          break;
        case 'auth/requires-recent-login':
          errorMessage = "Je sessie is verlopen. Log opnieuw in om je wachtwoord te wijzigen.";
          break;
        default:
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
    <div className="min-h-screen w-full bg-[#F9FAFB]">
      <div className="box-border flex flex-row justify-between items-center p-4 sm:p-6 px-4 sm:px-10 w-full h-[94px] bg-white border-b border-[#E4E4E7] fixed top-0 left-0 right-0 z-50">
        <div className="flex flex-row items-center p-0 gap-[42px] h-[46px]">
          <div className="flex items-center gap-[50px]">
            <img src="/Bol Expertise Logo 1.svg" alt="Bol Expertise Logo" className="w-[116px] h-[46px]" />
            <h1 className="hidden sm:block font-medium font-bold text-xl sm:text-2xl leading-8 text-[#09090B]">My profile</h1>
          </div>
        </div>
        <div className="flex flex-row items-center justify-end pr-4 sm:pr-8 gap-3 w-auto sm:w-[87px] h-10">
          <Button 
              variant="ghost"
              className="flex flex-row items-center gap-2 w-0 h-0 hover:bg-transparent pr-8"
              onClick={() => navigate('/faq')}
            >
              <div className="flex flex-row items-center p-0 gap-3 w-auto sm:w-[150px] h-10 cursor-pointer">
                <div className="flex flex-row items-center justify-center w-10 h-10 bg-[#F8FAFC] rounded-full flex-shrink-0">
                  <img 
                    src="/question.svg" 
                    alt="Question" 
                    className="w-10 h-10"
                  />
                </div>
                <span className="hidden sm:block w-[35px] h-5 font-medium text-sm leading-5 text-[#09090B]">FAQs</span>
              </div>
            </Button>
          </div>
      </div>

      <div className="w-full max-w-[1440px] mx-auto px-4 py-8 mt-[94px]">
        <div className="flex flex-col items-start px-4 sm:px-16 py-6 sm:py-10 gap-6 sm:gap-8 w-full sm:w-[512px] bg-white shadow-sm rounded-[24px] mx-auto">
          <div className="flex flex-col justify-center items-center p-0 gap-6 w-full sm:w-[384px]">
            {/* Header with back button */}
            <div className="flex flex-row justify-between items-start p-0 gap-3 w-full sm:w-[384px] h-10">
              <Button 
                variant="ghost"
                className="flex flex-row justify-center items-center p-2 gap-2 w-10 h-10 bg-[#F4F4F5] rounded-[6px]"
                onClick={() => navigate(-1)}
              >
                <img 
                  src="/arrow_left.svg" 
                  alt="arrow_left" 
                  className="w-90 h-90"
                />
              </Button>
            </div>

            {/* Title */}
            <div className="flex flex-col items-start p-0 gap-2 w-full sm:w-[384px]">
              <h1 className="w-full sm:w-[384px] font-bold text-xl sm:text-2xl leading-8 text-[#09090B]">
                Wachtwoord wijzigen
              </h1>
            </div>

            {/* Form */}
            <div className="flex flex-col justify-end items-start p-0 gap-4 w-full sm:w-[384px]">
              {/* Old Password */}
              <div className="flex flex-col items-start p-0 gap-2 w-full sm:w-[384px]">
                <Label className="w-full sm:w-[384px] h-5 font-medium text-sm leading-5 text-[#09090B]">
                  Oud wachtwoord
                </Label>
                <div className="flex flex-row items-center w-full sm:w-[384px] h-10 bg-white border border-[#E4E4E7] rounded-[6px]">
                  <Input
                    type={showOldPassword ? "text" : "password"}
                    className="flex-1 border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                    placeholder="Oud wachtwoord"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                  />
                  <button
                    onClick={() => setShowOldPassword(!showOldPassword)}
                    className="flex justify-center items-center w-10 h-10"
                  >
                    {showOldPassword ? (
                      <EyeOff className="w-6 h-6 text-[#09090B]" />
                    ) : (
                      <Eye className="w-6 h-6 text-[#09090B]" />
                    )}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div className="flex flex-col items-start p-0 gap-2 w-full sm:w-[384px]">
                <Label className="w-full sm:w-[384px] h-5 font-medium text-sm leading-5 text-[#09090B]">
                  Nieuw wachtwoord
                </Label>
                <div className="flex flex-row items-center w-full sm:w-[384px] h-10 bg-white border border-[#E4E4E7] rounded-[6px]">
                  <Input
                    type={showNewPassword ? "text" : "password"}
                    className="flex-1 border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                    placeholder="Nieuw wachtwoord"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <button
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="flex justify-center items-center w-10 h-10"
                  >
                    {showNewPassword ? (
                      <EyeOff className="w-6 h-6 text-[#09090B]" />
                    ) : (
                      <Eye className="w-6 h-6 text-[#09090B]" />
                    )}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="flex flex-col items-start p-0 gap-2 w-full sm:w-[384px]">
                <Label className="w-full sm:w-[384px] h-5 font-medium text-sm leading-5 text-[#09090B]">
                  Bevestig nieuw wachtwoord
                </Label>
                <div className="flex flex-row items-center w-full sm:w-[384px] h-10 bg-white border border-[#E4E4E7] rounded-[6px]">
                  <Input
                    type={showConfirmPassword ? "text" : "password"}
                    className="flex-1 border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                    placeholder="Bevestig nieuw wachtwoord"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <button
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="flex justify-center items-center w-10 h-10"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-6 h-6 text-[#09090B]" />
                    ) : (
                      <Eye className="w-6 h-6 text-[#09090B]" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <p className="w-full sm:w-[384px] text-sm text-red-500">{error}</p>
              )}

              {/* Password Requirements */}
              <p className="w-full sm:w-[327px] text-sm leading-5 text-[#71717A]">
                We raden aan een wachtwoord te kiezen dat:
                <div className="flex items-start pl-2 gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#71717A] mt-2"></div>
                  <span>Niet ergens anders wordt gebruikt</span>
                </div>
                <div className="flex items-start pl-2 gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#71717A] mt-2"></div>
                  <span>Minstens 8 tekens lang is</span>
                </div>
                <div className="flex items-start pl-2 gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#71717A] mt-2"></div>
                  <span>Hoofdletters en kleine letters bevat</span>
                </div>
                <div className="flex items-start pl-2 gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#71717A] mt-2"></div>
                  <span>Cijfers (0–9) en speciale tekens (!@$*...) bevat</span>
                </div>
              </p>

              {/* Submit Button */}
              <Button 
                className="flex flex-row justify-center items-center px-8 py-2 gap-2 w-full sm:w-[354px] h-11 bg-[#3730A3] rounded-[6px] text-white font-medium text-sm leading-5"
                onClick={handleSubmit}
                disabled={isLoading}
              >
                {isLoading ? "Bezig met opslaan..." : "Opslaan"}
              </Button>

              {/* Warning Message */}
              <p className="w-full sm:w-[384px] text-[12.5px] leading-4 text-center text-[#DC2626]">
                Na het wijzigen van je wachtwoord, word je automatisch uitgelogd. Log opnieuw in met je nieuwe wachtwoord om de wijziging te bevestigen.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full flex justify-center items-center">
        <p className="font-medium text-sm leading-5 text-center text-[#71717A]">
          © 2025 Bol Expertise. Alle rechten voorbehouden.
        </p>
      </div>
    </div>
  );
};

export default PasswordReset; 