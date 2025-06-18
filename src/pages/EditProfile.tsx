import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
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
    phoneCode: '+31',
    phone: '',
    streetAddress: '',
    cityAddress: '',
    postalCodeAddress: ''
  });

  useEffect(() => {
    if (userData) {
      setFormData({
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        companyName: userData.companyName || '',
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

  const handleSubmit = async () => {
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
      <div className="box-border flex flex-row justify-between items-center p-6 px-10 w-full h-[94px] bg-white border-b border-[#E4E4E7] fixed top-0 left-0 right-0 z-50">
        <div className="flex flex-row items-center p-0 gap-[42px] h-[46px]">
          <div className="flex items-center gap-[50px]">
            <img src="/Bol Expertise Logo 1.svg" alt="Bol Expertise Logo" className="w-[116px] h-[46px]" />
            <h1 className="font-medium font-bold text-2xl leading-8 text-[#09090B]">My profile</h1>
          </div>
        </div>
        <div className="flex flex-row items-center justify-end pr-8 gap-3 w-[87px] h-10">
            <Button 
              variant="ghost"
              className="flex flex-row items-center gap-2 w-10 h-10 bg-[#F8FAFC] rounded-full"
              onClick={() => navigate('/faq')}
            >
              <div className="flex flex-row items-center gap-2 w-10 h-10 bg-[#F8FAFC] rounded-full">
                  <img 
                    src="/question.svg" 
                    alt="Question" 
                    className="w-[90px] h-[90px]"
                  />
                  <span className="w-[35px] h-5 font-medium font-medium text-sm leading-5 text-[#09090B]">FAQs</span>
                </div>
            </Button>
          </div>
      </div>

      <div className="w-full max-w-[1440px] mx-auto px-4 py-8 mt-[94px]">
        <div className="flex flex-col items-start px-16 py-10 gap-8 w-[512px] bg-white shadow-sm rounded-[24px] mx-auto">
          <div className="flex flex-col justify-center items-center p-0 gap-6 w-[384px]">
            <div className="flex flex-row justify-between items-start p-0 gap-3 w-[384px] h-10">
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

            <div className="flex flex-col items-start p-0 gap-6 w-[384px]">
              <h1 className="w-[384px] font-medium font-bold text-2xl leading-8 text-[#09090B]">
                Contactgegevens bewerken
              </h1>

              <div className="flex flex-col items-start p-0 gap-6 w-[384px]">
                <div className="flex flex-col items-start p-0 gap-2 w-[384px]">
                  <Label className="w-[384px] h-5 font-medium font-medium text-sm leading-5 text-[#09090B]">
                    Voornaam
                  </Label>
                  <Input 
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="w-[384px] h-10 px-3 py-2 bg-white border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B]"
                    placeholder="Voornaam"
                  />
                </div>

                <div className="flex flex-col items-start p-0 gap-2 w-[384px]">
                  <Label className="w-[384px] h-5 font-medium font-medium text-sm leading-5 text-[#09090B]">
                    Achternaam
                  </Label>
                  <Input 
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="w-[384px] h-10 px-3 py-2 bg-white border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B]"
                    placeholder="Achternaam"
                  />
                </div>

                <div className="flex flex-col items-start p-0 gap-2 w-[384px]">
                  <Label className="w-[384px] h-5 font-medium font-medium text-sm leading-5 text-[#09090B]">
                    Bedrijfsnaam
                  </Label>
                  <Input 
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleInputChange}
                    className="w-[384px] h-10 px-3 py-2 bg-white border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B]"
                    placeholder="Bedrijfsnaam"
                  />
                </div>

                <div className="flex flex-col items-start p-0 gap-2 w-[384px]">
                  <Label className="w-[384px] h-5 font-medium font-medium text-sm leading-5 text-[#09090B]">
                    Telefoonnummer
                  </Label>
                  <PhoneInput
                    country={'nl'}
                    value={formData.phone}
                    onChange={handlePhoneChange}
                    inputClass="!w-[384px] !h-10 px-3 py-2 bg-white border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B]"
                    buttonClass="!h-10 border border-[#E4E4E7] rounded-[6px]"
                    containerClass="!w-[384px]"
                    preferredCountries={['nl', 'be', 'de', 'fr', 'gb', 'es', 'it']}
                    inputStyle={{ width: '384px', height: '40px' }}
                    containerStyle={{ width: '384px' }}
                    buttonStyle={{ height: '40px' }}
                  />
                </div>

                <div className="flex flex-col items-start p-0 gap-2 w-[384px]">
                  <Label className="w-[384px] h-5 font-medium font-medium text-sm leading-5 text-[#09090B]">
                    Straatnaam
                  </Label>
                  <Input 
                    name="streetAddress"
                    value={formData.streetAddress}
                    onChange={handleInputChange}
                    className="w-[384px] h-10 px-3 py-2 bg-white border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B]"
                    placeholder="Adres"
                  />
                </div>

                <div className="flex flex-col items-start p-0 gap-2 w-[384px]">
                  <Label className="w-[384px] h-5 font-medium font-medium text-sm leading-5 text-[#09090B]">
                    Plaats
                  </Label>
                  <Input 
                    name="cityAddress"
                    value={formData.cityAddress}
                    onChange={handleInputChange}
                    className="w-[384px] h-10 px-3 py-2 bg-white border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B]"
                    placeholder="Stad"
                  />
                </div>

                <div className="flex flex-col items-start p-0 gap-2 w-[384px]">
                  <Label className="w-[384px] h-5 font-medium font-medium text-sm leading-5 text-[#09090B]">
                    Postcode
                  </Label>
                  <Input 
                    name="postalCodeAddress"
                    value={formData.postalCodeAddress}
                    onChange={handleInputChange}
                    className="w-[384px] h-10 px-3 py-2 bg-white border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B]"
                    placeholder="Postcode"
                  />
                </div>
              </div>

              <Button 
                className="flex flex-row justify-center items-center px-8 py-2 gap-2 w-[384px] h-11 bg-[#3730A3] rounded-[6px] text-white font-medium font-medium text-sm leading-5"
                onClick={handleSubmit}
              >
                Opslaan
              </Button>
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