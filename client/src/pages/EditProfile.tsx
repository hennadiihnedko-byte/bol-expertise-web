import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom"
import { ArrowLeft, HelpCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { useUser } from "@/contexts/UserContext";
import { useToast } from "@/components/ui/use-toast";
import { doc, updateDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

const EditProfile = () => {
  const navigate = useNavigate();
  const { userData, loading } = useUser();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    companyName: '',
    email: auth.currentUser?.email || '',
    phoneCode: '+31',
    phone: '',
    streetAddress: '',
    cityAddress: '',
    postalCodeAddress: ''
  });
  const [phoneError, setPhoneError] = useState<string>("");

  useEffect(() => {
    if (userData) {
      setFormData({
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        companyName: userData.companyName || '',
        email: userData.email || auth.currentUser?.email || '',
        phoneCode: userData.phoneCode || '+31',
        phone: userData.phone || '',
        streetAddress: userData.streetAddress || '',
        cityAddress: userData.cityAddress || '',
        postalCodeAddress: userData.postalCodeAddress || ''
      });
    }
  }, [userData]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    // Capitalize first letter of the input value
    const capitalizedValue = value.charAt(0).toUpperCase() + value.slice(1);
    setFormData(prev => ({
      ...prev,
      [name]: capitalizedValue
    }));
  };

  const handlePhoneChange = (value: string, country: any) => {
    setFormData(prev => ({
      ...prev,
      phone: value,
      phoneCode: `+${country.dialCode}`
    }));
  };

  const isPhoneValid = (phone: string) => {
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, "");
    // Accept +316... or 06... for mobile, and +31[1-9]... or 0[1-9]... for landline
    if (cleaned.startsWith("316") && cleaned.length === 11) return true; // +316...
    if (cleaned.startsWith("6") && cleaned.length === 9) return true;    // 6...
    if (cleaned.startsWith("0") && cleaned.length === 10) return true;   // 0[1-9]...
    if (cleaned.startsWith("31") && cleaned.length === 11 && cleaned[2] !== '6') return true; // +31[1-9]... (landline)
    return false;
  };

  const sendProfileUpdateEmail = async (formData: any) => {
    try {
      await fetch("http://localhost:3000/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: "Profiel bijgewerkt",
          html: `
            <h2>Profiel bijgewerkt</h2>
            <p><b>Voornaam:</b> ${formData.firstName}</p>
            <p><b>Achternaam:</b> ${formData.lastName}</p>
            <p><b>Bedrijfsnaam:</b> ${formData.companyName}</p>
            <p><b>Email:</b> ${formData.email}</p>
            <p><b>Telefoon:</b> ${formData.phoneCode} ${formData.phone}</p>
            <p><b>Straat:</b> ${formData.streetAddress}</p>
            <p><b>Stad:</b> ${formData.cityAddress}</p>
            <p><b>Postcode:</b> ${formData.postalCodeAddress}</p>
          `
        }),
      });
    } catch (error) {
      console.error("Error sending profile update email:", error);
    }
  };

  const handleSubmit = async () => {
    if (!isPhoneValid(formData.phone)) {
      setPhoneError("Voer een geldig Nederlands telefoonnummer in.");
      return;
    } else {
      setPhoneError("");
    }
    try {
      const user = auth.currentUser;
      if (!user) {
        navigate('/login');
        return;
      }

      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        ...formData,
        updatedAt: new Date().toISOString()
      });

      // Send email notification for profile update
      await sendProfileUpdateEmail(formData);

      toast({
        title: "Profiel bijgewerkt",
        description: "Je profiel is succesvol bijgewerkt.",
      });
      navigate('/profile');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        variant: "destructive",
        title: "Fout",
        description: "Er is een fout opgetreden bij het bijwerken van je profiel.",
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
            <div className="flex flex-row justify-between items-start p-0 gap-3 w-full h-10">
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

            <div className="flex flex-col items-start p-0 gap-6 w-full">
              <h1 className="w-full font-medium font-bold text-xl sm:text-2xl leading-8 text-[#09090B]">
                Contactgegevens bewerken
              </h1>

              <div className="flex flex-col items-start p-0 gap-6 w-full">
                <div className="flex flex-col items-start p-0 gap-2 w-full">
                  <Label className="w-full h-5 font-medium font-medium text-sm leading-5 text-[#09090B]">
                    Voornaam
                  </Label>
                  <Input 
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="w-full h-10 px-3 py-2 bg-white border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B]"
                    placeholder="Voornaam"
                  />
                </div>

                <div className="flex flex-col items-start p-0 gap-2 w-full">
                  <Label className="w-full h-5 font-medium font-medium text-sm leading-5 text-[#09090B]">
                    Achternaam
                  </Label>
                  <Input 
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="w-full h-10 px-3 py-2 bg-white border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B]"
                    placeholder="Achternaam"
                  />
                </div>

                <div className="flex flex-col items-start p-0 gap-2 w-full">
                  <Label className="w-full h-5 font-medium font-medium text-sm leading-5 text-[#09090B]">
                    Bedrijfsnaam
                  </Label>
                  <Input 
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleInputChange}
                    className="w-full h-10 px-3 py-2 bg-white border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B]"
                    placeholder="Bedrijfsnaam"
                  />
                </div>

                <div className="flex flex-col items-start p-0 gap-2 w-full">
                  <Label className="w-full h-5 font-medium font-medium text-sm leading-5 text-[#09090B]">
                    E-mailadres
                  </Label>
                  <Input 
                    name="email"
                    value={formData.email}
                    readOnly
                    className="w-full h-10 px-3 py-2 bg-[#F4F4F5] border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B] cursor-not-allowed"
                    placeholder="E-mailadres"
                  />
                </div>

                <div className="flex flex-col items-start p-0 gap-2 w-full">
                  <Label className="w-full h-5 font-medium font-medium text-sm leading-5 text-[#09090B]">
                    Telefoonnummer
                  </Label>
                  <PhoneInput
                    country={'nl'}
                    value={formData.phone}
                    onChange={handlePhoneChange}
                    inputClass="!w-full !h-10 px-3 py-2 bg-white border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B]"
                    containerClass="w-full"
                  />
                  {phoneError && (
                    <span className="text-red-500 text-xs mt-1">{phoneError}</span>
                  )}
                </div>

                <div className="flex flex-col items-start p-0 gap-2 w-full">
                  <Label className="w-full h-5 font-medium font-medium text-sm leading-5 text-[#09090B]">
                    Straat
                  </Label>
                  <Input 
                    name="streetAddress"
                    value={formData.streetAddress}
                    onChange={handleInputChange}
                    className="w-full h-10 px-3 py-2 bg-white border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B]"
                    placeholder="Straat"
                  />
                </div>

                <div className="flex flex-col items-start p-0 gap-2 w-full">
                  <Label className="w-full h-5 font-medium font-medium text-sm leading-5 text-[#09090B]">
                    Stad
                  </Label>
                  <Input 
                    name="cityAddress"
                    value={formData.cityAddress}
                    onChange={handleInputChange}
                    className="w-full h-10 px-3 py-2 bg-white border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B]"
                    placeholder="Stad"
                  />
                </div>

                <div className="flex flex-col items-start p-0 gap-2 w-full">
                  <Label className="w-full h-5 font-medium font-medium text-sm leading-5 text-[#09090B]">
                    Postcode
                  </Label>
                  <Input 
                    name="postalCodeAddress"
                    value={formData.postalCodeAddress}
                    onChange={handleInputChange}
                    className="w-full h-10 px-3 py-2 bg-white border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B]"
                    placeholder="Postcode"
                  />
                </div>
              </div>

              <div className="flex flex-col items-start p-0 gap-4 w-full">
                <Button 
                  className="flex flex-row justify-center items-center p-2 gap-2 w-full h-11 bg-[#3730A3] rounded-md"
                  onClick={handleSubmit}
                >
                  <span className="w-full h-5 font-medium text-sm leading-5 text-white">Opslaan</span>
                </Button>
              </div>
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

export default EditProfile; 