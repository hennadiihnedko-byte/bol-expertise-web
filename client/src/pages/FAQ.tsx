import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqData = [
  {
    question: "Wat is de Bol Expertise app?",
    answer: "De Bol Expertise app is een mobiele applicatie waarmee schade-experts, garages en importeurs eenvoudig voertuigen kunnen beheren, schades registreren, werkbonnen aanmaken en klantinformatie bijhouden."
  },
  {
    question: "Voor wie is deze app bedoeld?",
    answer: "De app is bedoeld voor professionals in de automotive branche, zoals schade-experts, garagehouders, taxateurs en importeurs die hun processen willen digitaliseren en efficiënter willen werken."
  },
  {
    question: "Welke functies biedt de app?",
    answer: <p>De app biedt onder andere:<br/>Scannen van kenteken of chassisnummer (VIN)<br/>Importeren van voertuiggegevens via RDW<br/>Aanmaken en beheren van werkbonnen<br/>Toevoegen van foto's, opmerkingen en schades<br/>Versturen van rapporten naar klanten via WhatsApp of e-mail<br/>Klantbeheer (relatiebeheer)<br/>Eigen checklists maken voor APK of intake</p>
  },
  {
    question: "Is de app gratis te gebruiken?",
    answer: "De basisfuncties zijn mogelijk gratis beschikbaar. Voor geavanceerde functionaliteiten of koppelingen met externe APIs (zoals RDW, VWE, NAP) kunnen kosten van toepassing zijn. Neem contact met ons op voor de actuele tarieven."
  },
  {
    question: "Kan ik de app koppelen met mijn huidige softwaresystemen?",
    answer: "In veel gevallen is dat mogelijk. We bieden integraties of maatwerkkoppelingen aan voor systemen zoals boekhouding, facturatie of DMS. Vraag naar de mogelijkheden."
  },
  {
    question: "Heb ik internet nodig om de app te gebruiken?",
    answer: "Voor de meeste functies is een internetverbinding nodig, bijvoorbeeld voor het ophalen van voertuiggegevens of het verzenden van rapporten. Sommige handelingen kunnen offline worden voorbereid en later worden gesynchroniseerd."
  },
  {
    question: "Wat gebeurt er met mijn gegevens?",
    answer: "Wij behandelen jouw gegevens zorgvuldig en verwerken persoonsgegevens volgens onze privacyverklaring. Gegevens worden niet verkocht aan derden."
  },
  {
    question: "Hoe geef ik collega's of monteurs toegang?",
    answer: "Binnen de app kun je gebruikers aanmaken en rollen toewijzen. Je bepaalt zelf wie toegang heeft tot welke onderdelen van het systeem."
  },
  {
    question: "Wat moet ik doen als ik mijn wachtwoord ben vergeten?",
    answer: "Gebruik de optie 'Wachtwoord vergeten?' op het inlogscherm. Je ontvangt een e-mail met instructies om een nieuw wachtwoord aan te maken."
  },
  {
    question: "Waar kan ik terecht voor hulp of ondersteuning?",
    answer: <p>Je kunt contact opnemen via:<br/> E-mail: info@reckersco.nl<br/> Website: www.reckersco.nl</p>
  },
];

const FAQ = () => {
  const navigate = useNavigate();
  const [openIndices, setOpenIndices] = useState<number[]>([]);

  const handleAccordion = (idx: number) => {
    setOpenIndices(prev => 
      prev.includes(idx) 
        ? prev.filter(i => i !== idx) 
        : [...prev, idx]
    );
  };

  return (
    <div className="min-h-screen w-full bg-[#F9FAFB]">
      <div className="box-border flex flex-row justify-between items-center p-4 sm:p-6 px-4 sm:px-10 w-full h-[94px] bg-white border-b border-[#E4E4E7] fixed top-0 left-0 right-0 z-50">
        <div className="flex flex-row items-center p-0 gap-[42px] h-[46px]">
          <div className="flex items-center gap-[50px]">
            <img src="/Bol Expertise Logo 1.svg" alt="Bol Expertise Logo" className="w-[116px] h-[46px]" />
            <h1 className="hidden sm:block font-medium font-bold text-xl sm:text-2xl leading-8 text-[#09090B]">Veelgestelde Vragen(FAQ)</h1>
          </div>
        </div>
      </div>

      <div className="w-full max-w-[1440px] mx-auto px-4 py-8 mt-[94px]">
        <div className="flex flex-col items-start px-4 sm:px-16 py-6 sm:py-10 gap-6 sm:gap-8 w-full sm:w-[768px] bg-white shadow-sm rounded-[24px] mx-auto">
          <div className="flex flex-col justify-center items-center p-0 gap-6 w-full sm:w-[640px] self-center">
            {/* Frame 70 - Header block for back button */}
            <div className="flex flex-col items-center p-0 gap-4 w-full sm:w-[640px] h-10">
              {/* Frame 140 - Row with back button and spacer */}
              <div className="flex flex-row justify-between items-start p-0 gap-3 w-full sm:w-[640px] h-10">
                <Button
                  variant="ghost"
                  className="flex flex-row justify-center items-center p-2 gap-2 w-10 h-10 bg-[#F4F4F5] rounded-[6px]"
                  onClick={() => navigate(-1)}
                >
                  <img
                    src="/arrow_left.svg"
                    alt="arrow_left"
                    className="w-[94px] h-[94px]"
                  />
                </Button>
                <Button className="opacity-0 w-10 h-10"></Button>
              </div>
            </div>

            {/* Frame 94 - Main content (title + accordions) */}
            <div className="flex flex-col items-start p-0 gap-6 w-full sm:w-[640px]">
              {/* Frame 10 - Title */}
              <div className="flex flex-col items-start p-0 gap-2 w-full sm:w-[640px]">
                <h1 className="w-full sm:w-[640px] font-bold text-xl sm:text-2xl leading-8 text-[#09090B]">Veelgestelde Vragen (FAQ)</h1>
              </div>

              {/* Frame 94 (nested) - Accordion container */}
              <div className="flex flex-col items-start p-0 w-full sm:w-[640px]">
                {faqData.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-start w-full sm:w-[640px] border-b border-[#E4E4E7]"
                  >
                    <button
                      className="flex flex-row justify-between items-center w-full sm:w-[640px] h-14 py-4 px-0 focus:outline-none"
                      onClick={() => handleAccordion(idx)}
                    >
                      <span className="font-medium text-base leading-6 text-[#18181B] text-left w-full sm:w-[624px]">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#18181B] transition-transform duration-200 ${openIndices.includes(idx) ? '-rotate-180' : 'rotate-0'}`}
                      />
                    </button>
                    {openIndices.includes(idx) && (
                      <div className="flex flex-col justify-center items-center px-0 pb-4 w-full sm:w-[640px]">
                        <span className="w-full sm:w-[640px] font-normal text-sm leading-5 text-[#71717A] text-left">
                          {item.answer}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full flex justify-center items-center mt-[50px] mb-[20px]">
        <p className="font-medium text-sm leading-5 text-center text-[#71717A]">
          © 2025 Bol Expertise. Alle rechten voorbehouden.
        </p>
      </div>
    </div>
  );
};

export default FAQ; 