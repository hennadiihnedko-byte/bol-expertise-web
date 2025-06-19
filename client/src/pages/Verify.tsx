import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { useState, useCallback } from "react";
import { auth, db } from "@/lib/firebase";
import { doc, setDoc } from "firebase/firestore";
import { useToast } from "@/components/ui/use-toast";
import { Checkbox } from "@/components/ui/checkbox";
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import debounce from 'lodash/debounce';

interface AddressResult {
  display_name: string;
  address: {
    road?: string;
    house_number?: string;
    postcode?: string;
    city?: string;
    state?: string;
    country?: string;
  };
}

interface FormDataType {
  firstName: string;
  lastName: string;
  companyName: string;
  email: string;
  phone: string;
  phoneCode: string;
  inspectionAddress: string;
  streetAddress: string;
  cityAddress: string;
  postalCodeAddress: string;
  receiveEmails: boolean;
}

const Verify = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<AddressResult[]>([]);
  const [formData, setFormData] = useState<FormDataType>({
    firstName: "",
    lastName: "",
    companyName: "",
    email: auth.currentUser?.email || "",
    phone: "",
    phoneCode: "+31",
    inspectionAddress: "",
    streetAddress: "",
    cityAddress: "",
    postalCodeAddress: "",
    receiveEmails: true,
  });
  const [phoneError, setPhoneError] = useState<string>("");

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce(async (query: string) => {
      if (query.length < 3) {
        setSearchResults([]);
        return;
      }

      setIsSearching(true);
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            query
          )}&countrycodes=nl&limit=5&addressdetails=1`
        );
        const data = await response.json();
        setSearchResults(data);
      } catch (error) {
        console.error('Error searching address:', error);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 300),
    []
  );

  const handleAddressSearch = (value: string) => {
    handleInputChange('inspectionAddress', value);
    debouncedSearch(value);
  };

  const handleAddressSelect = (result: AddressResult) => {
    const address = result.address;
    const formattedAddress = [
      `${address.road || ''}${address.house_number ? ` ${address.house_number}` : ''}`,
      `${address.postcode || ''} ${address.city || ''}`
    ].filter(Boolean).join(', ');

    setFormData(prev => ({
      ...prev,
      inspectionAddress: formattedAddress,
      streetAddress: `${address.road || ''} ${address.house_number || ''}`.trim(),
      cityAddress: address.city || '',
      postalCodeAddress: address.postcode || ''
    }));
    setSearchResults([]);
  };

  const isFormValid = () => {
    return (
      formData.firstName.trim() !== "" &&
      formData.lastName.trim() !== "" &&
      formData.companyName.trim() !== "" &&
      formData.email.trim() !== "" &&
      formData.phone.trim() !== "" &&
      formData.inspectionAddress.trim() !== ""
    );
  };

  const capitalizeFirstLetter = (string: string) => {
    return string.charAt(0).toUpperCase() + string.slice(1);
  };

  const handleInputChange = (field: string, value: string) => {
    // Only capitalize first letter for text fields, not for email, phone, or phoneCode
    const shouldCapitalize = ['firstName', 'lastName', 'companyName', 'inspectionAddress'].includes(field);
    const processedValue = shouldCapitalize ? capitalizeFirstLetter(value) : value;
    
    setFormData(prev => ({
      ...prev,
      [field]: processedValue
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

  const sendVerificationEmail = async (formData: FormDataType) => {
    try {
      await fetch("http://localhost:3000/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: `Nieuwe gebruiker verificatie: ${formData.firstName} ${formData.lastName}, ${formData.companyName}, ${formData.cityAddress}`,
          html: `
            <h2>Nieuwe Gebruiker Informatie</h2>
            <p><b>Naam:</b> ${formData.firstName} ${formData.lastName}</p>
            <p><b>Bedrijfsnaam:</b> ${formData.companyName}</p>
            <p><b>Email:</b> ${formData.email}</p>
            <p><b>Telefoon:</b> ${formData.phoneCode} ${formData.phone}</p>
            <p><b>Adres:</b> ${formData.streetAddress}, ${formData.postalCodeAddress}, ${formData.cityAddress}</p>
            <p><b>Land:</b> Nederland</p>
          `
        }),
      });
    } catch (error) {
      console.error("Error sending verification email:", error);
    }
  };

  const handleSubmit = async () => {
    if (!isPhoneValid(formData.phone)) {
      setPhoneError("Voer een geldig Nederlands telefoonnummer in.");
      return;
    } else {
      setPhoneError("");
    }
    const user = auth.currentUser;
    if (!user) {
      navigate('/login');
      return;
    }

    setIsLoading(true);
    try {
      // Save user profile to Firestore
      await setDoc(doc(db, 'users', user.uid), {
        ...formData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      // Send email if checkbox is selected
      if (formData.receiveEmails) {
        await sendVerificationEmail(formData);
      }

      toast({
        title: "Profiel opgeslagen",
        description: "Je contactgegevens zijn succesvol opgeslagen.",
      });

      // Navigate to dashboard after successful save
      navigate('/dashboard');
    } catch (error) {
      console.error('Error saving user profile:', error);
      toast({
        variant: "destructive",
        title: "Fout bij opslaan",
        description: "Er is een fout opgetreden bij het opslaan van je gegevens.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-screen bg-[#F9FAFB]">
      <div className="flex flex-col items-center justify-start sm:justify-center min-h-screen py-4 sm:py-8 px-4 sm:px-0">
        <div className="w-[140px] sm:w-[180px] h-[54px] sm:h-[70px] mb-6 sm:mb-8 hidden sm:block">
          <img 
            src="/Bol Expertise Logo 1.svg" 
            alt="Bol Expertise Logo" 
            className="w-full h-full object-contain"
          />
        </div>
        
        <div className="flex flex-col items-start px-4 sm:px-16 py-6 sm:py-10 gap-6 sm:gap-8 w-full sm:w-[512px] bg-white shadow-sm rounded-[24px]">
          <div className="flex flex-col justify-center items-center p-0 gap-6 w-full sm:w-[384px]">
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
              <div className="flex flex-row justify-center items-center w-[72px] h-[72px]">
                <img 
                  src="/Verify Avatar.svg" 
                  alt="Verify Avatar" 
                  className="w-[72px] h-[72px]"
                />
              </div>
              <div className="w-10" /> {/* Spacer to balance the layout */}
            </div>

            <div className="flex flex-col items-start p-0 pt-6 gap-6 w-full sm:w-[384px]">
              <div className="flex flex-col items-center p-0 gap-2 w-full sm:w-[384px]">
                <h1 className="w-full sm:w-[384px] font-medium text-xl sm:text-2xl leading-8 sm:leading-10 text-[#09090B] text-center">
                  Bevestig je gegevens
                </h1>
                <div className="flex flex-col items-center p-0 gap-0 w-full sm:w-[384px]">
                  <p className="w-full sm:w-[384px] font-medium text-sm leading-5 text-[#09090B] text-center">
                    We controleren deze gegevens om zeker te weten dat  
                  </p>
                  <p className="w-full sm:w-[384px] font-medium text-sm leading-5 text-[#09090B] text-center">
                    onze expert op de juiste plek en bij de juiste persoon
                  </p>
                  <p className="w-full sm:w-[384px] font-medium text-sm leading-5 text-[#09090B] text-center">
                    langskomt.
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-start p-0 gap-6 w-full sm:w-[384px]">
                <div className="flex flex-col items-start p-0 gap-2 w-full sm:w-[384px]">
                  <Label className="w-full sm:w-[384px] h-5 font-medium text-sm leading-5 text-[#09090B]">
                    Voornaam
                  </Label>
                  <Input 
                    className="w-full sm:w-[384px] h-10 px-3 py-2 bg-white border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B]"
                    placeholder="Voornaam"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                  />
                </div>

                <div className="flex flex-col items-start p-0 gap-2 w-full sm:w-[384px]">
                  <Label className="w-full sm:w-[384px] h-5 font-medium text-sm leading-5 text-[#09090B]">
                    Achternaam
                  </Label>
                  <Input 
                    className="w-full sm:w-[384px] h-10 px-3 py-2 bg-white border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B]"
                    placeholder="Achternaam"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                  />
                </div>

                <div className="flex flex-col items-start p-0 gap-2 w-full sm:w-[384px]">
                  <Label className="w-full sm:w-[384px] h-5 font-medium text-sm leading-5 text-[#09090B]">
                    Bedrijfsnaam
                  </Label>
                  <Input 
                    className="w-full sm:w-[384px] h-10 px-3 py-2 bg-white border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B]"
                    placeholder="Bedrijfsnaam"
                    value={formData.companyName}
                    onChange={(e) => handleInputChange('companyName', e.target.value)}
                  />
                </div>

                <div className="flex flex-col items-start p-0 gap-2 w-full sm:w-[384px]">
                  <Label className="w-full sm:w-[384px] h-5 font-medium text-sm leading-5 text-[#09090B]">
                    E-mailadres
                  </Label>
                  <Input 
                    className="w-full sm:w-[384px] h-10 px-3 py-2 bg-[#F4F4F5] border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B] cursor-not-allowed"
                    type="email"
                    placeholder="E-mailadres"
                    value={formData.email}
                    readOnly
                  />
                </div>

                <div className="flex flex-col items-start p-0 gap-2 w-full sm:w-[384px]">
                  <Label className="w-full sm:w-[384px] h-5 font-medium text-sm leading-5 text-[#09090B]">
                    Telefoonnummer
                  </Label>
                  <PhoneInput
                    country={'nl'}
                    value={formData.phone}
                    onChange={handlePhoneChange}
                    inputClass="!w-full sm:!w-[384px] !h-10 px-3 py-2 bg-white border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B]"
                    buttonClass="!h-10 border border-[#E4E4E7] rounded-[6px]"
                    containerClass="!w-full sm:!w-[384px]"
                    preferredCountries={['nl', 'be', 'de', 'fr', 'gb', 'es', 'it']}
                    inputStyle={{ width: '100%', height: '40px' }}
                    containerStyle={{ width: '100%' }}
                    buttonStyle={{ height: '40px' }}
                  />
                  {phoneError && (
                    <span className="text-red-500 text-xs mt-1">{phoneError}</span>
                  )}
                </div>

                <div className="flex flex-col items-start p-0 gap-2 w-full sm:w-[384px]">
                  <Label className="w-full sm:w-[384px] h-5 font-medium text-sm leading-5 text-[#09090B]">
                    Bezichtigingsadres
                  </Label>
                  <div className="relative w-full">
                    <Input 
                      className="w-full sm:w-[384px] h-10 px-3 py-2 bg-white border border-[#E4E4E7] rounded-[6px] font-medium text-sm leading-5 text-[#09090B]"
                      placeholder="Bezichtigingsadres"
                      value={formData.inspectionAddress}
                      onChange={(e) => handleAddressSearch(e.target.value)}
                    />
                    {isSearching && (
                      <div className="absolute right-3 top-3">
                        <div className="w-4 h-4 border-2 border-[#3730A3] border-t-transparent rounded-full animate-spin" />
                      </div>
                    )}
                    {searchResults.length > 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-[#E4E4E7] rounded-[6px] shadow-lg max-h-48 overflow-y-auto">
                        {searchResults.map((result, index) => {
                          const address = result.address || {};
                          const displayAddress = [
                            `${address.road || ''}${address.house_number ? ` ${address.house_number}` : ''}`,
                            `${address.postcode || ''} ${address.city || ''}`
                          ].filter(Boolean).join(', ');

                          return (
                            <div
                              key={index}
                              className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                              onClick={() => handleAddressSelect(result)}
                            >
                              {displayAddress || result.display_name}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-start space-x-2 w-full sm:w-[384px]">
                  <Checkbox 
                    id="receiveEmails"
                    checked={formData.receiveEmails}
                    onCheckedChange={(checked) => {
                      setFormData(prev => ({
                        ...prev,
                        receiveEmails: checked as boolean
                      }));
                    }}
                    className="rounded-none mt-1"
                  />
                  <label
                    htmlFor="receiveEmails"
                    className="text-sm font-medium leading-5 peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-gray-500"
                  >
                    Ik ontvang graag e-mails over mijn afspraak, inclusief updates en bevestigingen.
                  </label>
                </div>

                <Button 
                  className="flex flex-row justify-center items-center px-8 py-2 gap-2 w-full sm:w-[384px] h-11 bg-[#3730A3] rounded-[6px] text-white font-medium text-sm leading-5"
                  onClick={handleSubmit}
                  disabled={isLoading || !isFormValid()}
                >
                  {isLoading ? "Bezig met opslaan..." : "Bevestigen"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full flex justify-center items-center py-4">
        <p className="font-['Inter'] text-sm leading-5 text-center text-[#71717A] px-4">
          © 2025 Bol Expertise. Alle rechten voorbehouden.
        </p>
      </div>
    </div>
  );
};

export default Verify; 