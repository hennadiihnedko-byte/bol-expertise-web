import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ChevronRight, X } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { auth, db } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { Checkbox } from "@/components/ui/checkbox";
import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { useUser } from "@/contexts/UserContext";

const Profile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const { userData, loading } = useUser();

  const handleLogout = async () => {
    try {
      // Clear any local storage or session data
      localStorage.clear();
      sessionStorage.clear();
      
      // Sign out from Firebase
      await signOut(auth);
      
      toast({
        title: "Uitgelogd",
        description: "Je bent succesvol uitgelogd.",
      });
      navigate('/login');
    } catch (error) {
      console.error('Error signing out:', error);
      toast({
        variant: "destructive",
        title: "Fout bij uitloggen",
        description: "Er is een fout opgetreden bij het uitloggen.",
      });
    }
  };

  const handleEmailPreferenceChange = async (checked: boolean) => {
    try {
      const user = auth.currentUser;
      if (!user) {
        navigate('/login');
        return;
      }

      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        receiveEmails: checked,
        updatedAt: new Date().toISOString()
      });

      toast({
        title: "Voorkeur bijgewerkt",
        description: "Je e-mail voorkeur is succesvol bijgewerkt.",
      });
    } catch (error) {
      console.error('Error updating email preference:', error);
      toast({
        variant: "destructive",
        title: "Fout",
        description: "Er is een fout opgetreden bij het bijwerken van je voorkeur.",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-[#F9FAFB]">
        <div className="w-full max-w-[1440px] mx-auto px-4 py-8 mt-[94px]">
          <div className="flex justify-center items-center h-[721px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#3730A3]"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#F9FAFB]">
      <div className="box-border flex flex-row justify-between items-center p-4 sm:p-6 px-4 sm:px-10 w-full h-[94px] bg-white border-b border-[#E4E4E7] fixed top-0 left-0 right-0 z-50">
        <div className="flex flex-row items-center p-0 gap-4 sm:gap-[42px] h-[46px]">
          <div className="flex items-center gap-4 sm:gap-[50px]">
            <img src="/Bol Expertise Logo 1.svg" alt="Bol Expertise Logo" className="w-[90px] sm:w-[116px] h-[36px] sm:h-[46px]" />
            <h1 className="font-medium font-bold text-xl sm:text-2xl leading-8 text-[#09090B]">My profile</h1>
          </div>
        </div>
        <div className="flex flex-row items-center justify-end pr-4 sm:pr-8 gap-3 w-[87px] h-10">
            <Button 
              variant="ghost"
              className="flex flex-row items-center gap-2 w-0 h-0 hover:bg-transparent"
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
        <div className="flex flex-col items-start px-4 sm:px-8 md:px-16 py-6 sm:py-8 md:py-10 gap-6 sm:gap-8 w-full max-w-[512px] bg-white shadow-sm rounded-[24px] mx-auto">
          <div className="flex flex-col justify-center items-center p-0 gap-6 w-full max-w-[384px]">
            {/* Header with back button and avatar */}
            <div className="flex flex-row justify-between items-start p-0 gap-3 w-full h-[90px]">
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
              <div className="flex flex-row justify-center items-center w-[90px] h-[90px] bg-[#EEF2FF] rounded-full">
                <img 
                  src="/Profile Avatar.svg" 
                  alt="User Avatar" 
                  className="w-90 h-90"
                />
              </div>
              <div className="w-10" /> {/* Spacer */}
            </div>

            {/* User Info */}
            <div className="flex flex-col items-center p-0 gap-6 sm:gap-8 w-full">
              <div className="flex flex-col items-center p-0 gap-2 w-full">
                <h1 className="w-full font-medium font-semibold text-lg leading-7 text-[#09090B] text-center">
                  {userData ? `${userData.firstName} ${userData.lastName}` : 'Loading...'}
                </h1>
                <div className="flex flex-col items-center p-0 gap-1 w-full">
                  <p className="w-full font-medium text-sm leading-5 text-[#71717A] text-center">
                    {userData?.companyName || 'Loading...'}
                  </p>
                  <p className="w-full font-medium text-sm leading-5 text-[#71717A] text-center">
                    {userData ?
                      [userData.streetAddress, userData.postalCodeAddress, userData.cityAddress]
                        .filter(Boolean)
                        .join(', ') || 'Loading...'
                      : 'Loading...'}
                  </p>
                  <p className="w-full font-medium text-sm leading-5 text-[#71717A] text-center">
                    {userData?.email || 'Loading...'}
                  </p>
                  <p className="w-full font-medium text-sm leading-5 text-[#71717A] text-center">
                    {userData ?
                      (() => {
                        const phone = userData.phone || '';
                        const code = userData.phoneCode || '';
                        if (phone.startsWith('+31') || phone.startsWith('31')) {
                          return `+31 ${phone.replace(/^\+?31/, '')}`;
                        } else if (phone.startsWith('0')) {
                          return phone;
                        } else {
                          return `${code} ${phone}`;
                        }
                      })()
                      : 'Loading...'}
                  </p>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="flex flex-col items-start p-0 w-full">
              {/* Edit Contact Info */}
              <div 
                className="flex flex-row justify-between items-center py-4 w-full border-b border-[#E4E4E7] cursor-pointer"
                onClick={() => navigate('/editprofile')}
              >
                <div className="flex flex-row items-center gap-3.5">
                  <img 
                    src="/pencil.svg" 
                    alt="pencil" 
                    className="w-90 h-90"
                  />
                  <span className="font-medium text-base leading-6 text-[#09090B]">
                    Contactgegevens bewerken
                  </span>
                </div>
                <ChevronRight className="w-6 h-6 text-[#71717A]" />
              </div>

              {/* Password */}
              <div 
                className="flex flex-row justify-between items-center py-4 w-full border-b border-[#E4E4E7] cursor-pointer"
                onClick={() => navigate('/passwordreset')}
              >
                <div className="flex flex-row items-center gap-3.5">
                  <img 
                    src="/lock-keyhole.svg" 
                    alt="lock-keyhole" 
                    className="w-90 h-90"
                  />
                  <span className="font-medium text-base leading-6 text-[#09090B]">
                    Wachtwoord wijzigen
                  </span>
                </div>
                <ChevronRight className="w-6 h-6 text-[#71717A]" />
              </div>

              {/* Privacy */}
              <div 
                className="flex flex-row justify-between items-center py-4 w-full border-b border-[#E4E4E7] cursor-pointer"
                onClick={() => navigate('/privacy')}
              >
                <div className="flex flex-row items-center gap-3.5">
                  <img 
                    src="/shield-check.svg" 
                    alt="shield-check" 
                    className="w-90 h-90"
                  />
                  <span className="font-medium text-base leading-6 text-[#09090B]">
                    Privacyverklaring
                  </span>
                </div>
                <ChevronRight className="w-6 h-6 text-[#71717A]" />
              </div>

              {/* Terms */}
              <div 
                className="flex flex-row justify-between items-center py-4 w-full border-b border-[#E4E4E7] cursor-pointer"
                onClick={() => navigate('/terms')}
              >
                <div className="flex flex-row items-center gap-3.5">
                  <img 
                    src="/file-lines.svg" 
                    alt="file-lines" 
                    className="w-90 h-90"
                  />
                  <span className="font-medium text-base leading-6 text-[#09090B]">
                    Algemene voorwaarden
                  </span>
                </div>
                <ChevronRight className="w-6 h-6 text-[#71717A]" />
              </div>

              {/* FAQ */}
              <div 
                className="flex flex-row justify-between items-center py-4 w-full border-b border-[#E4E4E7] cursor-pointer"
                onClick={() => navigate('/faq')}
              >
                <div className="flex flex-row items-center gap-3.5">
                  <img 
                    src="/circle-question.svg" 
                    alt="circle-question" 
                    className="w-90 h-90"
                  />
                  <span className="font-medium text-base leading-6 text-[#09090B]">
                    Veelgestelde vragen (FAQ)
                  </span>
                </div>
                <ChevronRight className="w-6 h-6 text-[#71717A]" />
              </div>

              {/* Logout */}
              <div 
                className="flex flex-row justify-between items-center py-4 w-full cursor-pointer"
                onClick={() => setShowLogoutDialog(true)}
              >
                <div className="flex flex-row items-center gap-3.5">
                  <img 
                    src="/arrow-left-from-bracket.svg" 
                    alt="arrow-left-from-bracket" 
                    className="w-90 h-90"
                  />
                  <span className="font-medium text-base leading-6 text-[#DC2626]">
                    Uitloggen
                  </span>
                </div>
                <ChevronRight className="w-6 h-6 text-[#71717A]" />
              </div>

              {/* Email Preference */}
              <div className="flex items-center space-x-2 mt-4">
                <Checkbox 
                  id="receiveEmails"
                  className="rounded-none"
                  checked={userData?.receiveEmails || false}
                  onCheckedChange={handleEmailPreferenceChange}
                />
                <label
                  htmlFor="receiveEmails"
                  className="text-sm font-medium leading-none text-gray-500"
                >
                  Ik ontvang graag e-mails over mijn afspraak, inclusief updates en bevestigingen.
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Logout Confirmation Dialog */}
      {showLogoutDialog && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-[425px] h-[148px] flex flex-col items-end gap-4">
            <div className="flex flex-col items-start gap-1.5 w-full">
              <h2 className="text-lg font-semibold text-[#18181B]">Uitloggen</h2>
              <p className="text-sm text-[#71717A]">Weet je zeker dat je wilt uitloggen?</p>
              </div>
            <div className="flex flex-row gap-4">
                <Button 
                  variant="outline"
                  onClick={() => setShowLogoutDialog(false)}
                className="bg-[#F4F4F5] text-[#18181B]"
                >
                Annuleren
                </Button>
                <Button 
                variant="default" 
                  onClick={handleLogout}
                className="bg-[#3730A3] text-white"
                >
                Uitloggen
                </Button>
            </div>
            <button 
              className="absolute top-4 right-4"
              onClick={() => setShowLogoutDialog(false)}
            >
              <X className="w-4 h-4 text-[#18181B]" />
            </button>
          </div>
        </div>
      )}

      <div className="w-full flex justify-center items-center">
        <p className="font-medium text-sm leading-5 text-center text-[#71717A]">
          © 2025 Bol Expertise. Alle rechten voorbehouden.
        </p>
      </div>
    </div>
  );
};

export default Profile; 