import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const Privacy = () => {
  const navigate = useNavigate();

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
        <div className="flex flex-col items-center px-4 sm:px-16 py-6 sm:py-10 gap-6 sm:gap-8 w-full sm:w-[768px] bg-white shadow-sm rounded-[24px] mx-auto">
          <div className="flex flex-col justify-center items-center p-0 gap-6 w-full sm:w-[640px]">
            {/* Header with back button */}
            <div className="flex flex-row justify-between items-start p-0 gap-3 w-full sm:w-[640px] h-10">
              <Button 
                variant="ghost"
                className="flex flex-row justify-center items-center p-2 gap-2 w-10 h-10 bg-[#F4F4F5] rounded-[6px]"
                onClick={() => navigate(-1)}
              >
                <img 
                  src="/arrow_left.svg" 
                  alt="arrow_left" 
                  className="w-[40px] h-[40px]"
                />
              </Button>
            </div>

            {/* Title */}
            <div className="flex flex-col items-start p-0 gap-2 w-full sm:w-[640px]">
              <h1 className="w-full sm:w-[640px] font-bold text-xl sm:text-2xl leading-8 text-[#09090B] mb-2">Privacyverklaring</h1>
              <p className="text-sm text-[#09090B] mb-6">Laatst bijgewerkt: 21 mei 2025</p>
            </div>

            {/* Content */}
            <div className="flex flex-col items-start p-0 gap-0 w-full sm:w-[640px]">
              <p className="text-sm text-[#09090B] mb-6">
                Deze privacyverklaring legt uit hoe Reckers & Co ("wij", "ons" of "onze") jouw persoonsgegevens verzamelt, gebruikt en beschermt wanneer je de Bol Expertise mobiele applicatie ("Applicatie" of "Dienst") gebruikt. Wij hechten veel waarde aan jouw privacy en willen transparant zijn over hoe we met jouw gegevens omgaan.
              </p>

              <h2 className="font-bold text-sm text-[#09090B] mb-1">1. Definities</h2>
              <p className="text-sm text-[#09090B] mb-4">
                <span>Applicatie:</span> Bol Expertise, aangeboden door Reckers & Co.<br/>
                <span>Persoonsgegevens:</span> Informatie die jou identificeert of gebruikt kan worden om jou te identificeren.<br/>
                <span>Gebruiksgegevens:</span> Automatisch verzamelde gegevens over hoe de Applicatie wordt geopend en gebruikt.<br/>
                <span>Apparaat:</span> Elk apparaat waarmee je de Applicatie gebruikt (bijv. smartphone of tablet).<br/>
                <span>Jij:</span> De gebruiker van de Applicatie of de persoon die de Applicatie gebruikt namens een organisatie.
              </p>

              <h2 className="font-bold text-sm text-[#09090B] mb-1">2. Welke gegevens verzamelen wij?</h2>
              <h3 className="text-sm text-[#09090B] mb-1">2.1 Persoonsgegevens</h3>
              <p className="text-sm text-[#09090B] mb-1">Bij gebruik van onze Applicatie kunnen wij je vragen om persoonsgegevens te verstrekken, waaronder maar niet beperkt tot:</p>
              <p className="list-disc text-sm text-[#09090B] mb-4">
                Volledige naam<br/>
                E-mailadres<br/>
                Telefoonnummer<br/>
                Adres en postcode<br/>
              </p>

              <h3 className="text-sm text-[#09090B] mb-1">2.2 Gebruiksgegevens</h3>
              <p className="text-sm text-[#09090B] mb-1">Gebruiksgegevens worden automatisch verzameld en kunnen bestaan uit:</p>
              <p className="list-disc text-sm text-[#09090B] mb-4">
                IP-adres van je apparaat<br/>
                Apparaattype en besturingssysteem<br/>
                Gebruikte functies in de app en tijdsbesteding<br/>
              </p>

              <h3 className="text-sm text-[#09090B] mb-1">2.3 Optionele toegang</h3>
              <p className="text-sm text-[#09090B] mb-4">Met jouw toestemming kan de app toegang krijgen tot je locatie, camera en fotobibliotheek om bepaalde functies mogelijk te maken. Deze toegang kun je op elk moment intrekken via de instellingen van je apparaat.</p>

              <h2 className="font-bold text-sm text-[#09090B] mb-1">3. Hoe gebruiken wij jouw gegevens?</h2>
              <p className="text-sm text-[#09090B] mb-1">Wij gebruiken je gegevens om:</p>
              <p className="list-disc text-sm text-[#09090B] mb-4">
                De Applicatie te leveren en onderhouden<br/>
                Je account en voorkeuren te beheren<br/>
                De prestaties en gebruikerservaring te verbeteren<br/>
                Belangrijke updates of serviceberichten te verzenden<br/>
                Te voldoen aan wettelijke verplichtingen<br/>
              </p>

              <h2 className="font-bold text-sm text-[#09090B] mb-1">4. Bewaartermijn</h2>
              <p className="text-sm text-[#09090B] mb-4">Wij bewaren persoonsgegevens alleen zolang als nodig is voor de hierboven beschreven doeleinden of zolang de wet dit vereist. Gebruiksgegevens kunnen langer worden bewaard voor interne analyses.</p>

              <h2 className="font-bold text-sm text-[#09090B] mb-1">5. Gegevens delen</h2>
              <p className="text-sm text-[#09090B] mb-4">Wij verkopen jouw gegevens niet. Wij kunnen gegevens delen met betrouwbare derde partijen die ons helpen bij het beheren van de Applicatie, mits zij zich verplichten tot vertrouwelijkheid.</p>

              <h2 className="font-bold text-sm text-[#09090B] mb-1">6. Jouw rechten</h2>
              <p className="list-disc text-sm text-[#09090B] mb-4">
                Je hebt het recht om:<br/>
                Je persoonsgegevens in te zien, te corrigeren of te verwijderen<br/>
                Je toestemming op elk moment in te trekken<br/>
                Contact met ons op te nemen voor vragen of klachten<br/>
              </p>

              <h2 className="font-bold text-sm text-[#09090B] mb-1">7. Beveiliging</h2>
              <p className="text-sm text-[#09090B] mb-4">Wij nemen passende beveiligingsmaatregelen om jouw gegevens te beschermen, maar geen enkel systeem is 100% veilig. Het gebruik van de Applicatie is op eigen risico.</p>

              <h2 className="font-bold text-sm text-[#09090B] mb-1">8. Privacy van kinderen</h2>
              <p className="text-sm text-[#09090B] mb-4">Deze app is niet bedoeld voor kinderen jonger dan 13 jaar. Wij verzamelen niet bewust persoonsgegevens van minderjarigen.</p>

              <h2 className="font-bold text-sm text-[#09090B] mb-1">9. Wijzigingen in deze verklaring</h2>
              <p className="text-sm text-[#09090B] mb-4">Wij kunnen deze privacyverklaring van tijd tot tijd bijwerken. Bij belangrijke wijzigingen word je hiervan op de hoogte gesteld via de app of per e-mail.</p>

              <h2 className="font-bold text-sm text-[#09090B] mb-1">10. Contact</h2>
              <p className="text-sm text-[#09090B] mb-0">Voor vragen kun je contact met ons opnemen via:<br/>E-mail: info@reckersco.nl<br/>Website: www.reckersco.nl</p>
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

export default Privacy; 