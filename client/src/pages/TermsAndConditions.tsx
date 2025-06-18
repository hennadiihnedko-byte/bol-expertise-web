import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const TermsAndConditions = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-full bg-[#F9FAFB] flex flex-col">
      {/* Header Bar */}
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

      {/* Main Content */}
      <div className="w-full max-w-[1440px] mx-auto px-4 py-8 mt-[94px] flex-1">
        <div className="flex flex-col items-start p-4 sm:p-[40px_64px] gap-6 sm:gap-8 w-full sm:w-[768px] bg-white shadow-sm rounded-[24px] mx-auto">
          <div className="flex flex-col justify-center items-center p-0 gap-6 w-full sm:w-[640px] self-center">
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
              <h1 className="w-full sm:w-[640px] font-bold text-xl sm:text-2xl leading-8 text-[#09090B] mb-5">Algemene voorwaarden</h1>
              <p className="font-bold text-sm text-[#09090B] mb-6">Laatst bijgewerkt: 21 mei 2025</p>
            </div>

            {/* Content */}
            <div className="flex flex-col items-start pt-6 sm:pt-12 w-full sm:w-[640px]">
              <p className="text-sm text-[#09090B] mb-6">
                  Van toepassing op het gebruik van de mobiele applicatie Bol Expertise, aangeboden door Reckers & Co, gevestigd te Dordrecht, Nederland.
              </p>
              <h2 className="font-bold text-sm text-[#09090B] mb-1">1. Toepasselijkheid</h2>
              <p className="text-sm text-[#09090B] mb-5">
                  Deze algemene voorwaarden zijn van toepassing op elk gebruik van de Bol Expertise mobiele applicatie (“Applicatie”), inclusief alle bijbehorende diensten en functionaliteiten.
              </p>
              <h2 className="font-bold text-sm text-[#09090B] mb-1">2. Gebruiker</h2>
              <p className="text-sm text-[#09090B] mb-5">
                  De gebruiker (“je”, “jij”) is een natuurlijk persoon of een vertegenwoordiger van een organisatie die gebruikmaakt van de Applicatie.
              </p>
              <h2 className="font-bold text-sm text-[#09090B] mb-1">3. Gebruik van de Applicatie</h2>
              <p className="text-sm text-[#09090B] mb-5">
                  De Applicatie mag uitsluitend worden gebruikt voor legitieme doeleinden. Je mag de Applicatie niet gebruiken op een manier die de werking ervan verstoort of schade veroorzaakt aan Reckers & Co of derden. Het is verboden de Applicatie te kopiëren, wijzigen, reverse engineeren of op andere wijze misbruiken.
              </p>
              <h2 className="font-bold text-sm text-[#09090B] mb-1">4. Intellectueel Eigendom</h2>
              <p className="text-sm text-[#09090B] mb-5">
                  Alle rechten, waaronder auteursrechten en merkrechten, op de Applicatie en alle bijbehorende content blijven te allen tijde eigendom van Reckers & Co. Je verkrijgt uitsluitend een beperkt, niet-exclusief, niet-overdraagbaar recht om de Applicatie te gebruiken volgens deze voorwaarden.
              </p>
              <h2 className="font-bold text-sm text-[#09090B] mb-1">5. Persoonsgegevens</h2>
              <p className="text-sm text-[#09090B] mb-5">
                  Het gebruik van de Applicatie kan het verwerken van persoonsgegevens inhouden. Onze privacyverklaring is van toepassing en maakt integraal deel uit van deze voorwaarden.
              </p>
              <h2 className="font-bold text-sm text-[#09090B] mb-1">6. Beschikbaarheid en Onderhoud</h2>
              <p className="text-sm text-[#09090B] mb-5">
                  Wij streven naar een goed functionerende Applicatie, maar bieden geen garanties met betrekking tot foutloze werking, continuïteit of beschikbaarheid. Wij behouden ons het recht voor om (delen van) de Applicatie op elk moment aan te passen, tijdelijk of permanent buiten gebruik te stellen of te beëindigen.
              </p>
              <h2 className="font-bold text-sm text-[#09090B] mb-1">7. Aansprakelijkheid</h2>
              <p className="text-sm text-[#09090B] mb-5">
                  Reckers & Co is niet aansprakelijk voor directe of indirecte schade als gevolg van het gebruik van de Applicatie, tenzij sprake is van opzet of grove nalatigheid. Gebruik van de Applicatie is volledig op eigen risico.
              </p>
              <h2 className="font-bold text-sm text-[#09090B] mb-1">8. Wijzigingen</h2>
              <p className="text-sm text-[#09090B] mb-5">
                  Wij behouden ons het recht voor om deze algemene voorwaarden op elk moment te wijzigen. Bij ingrijpende wijzigingen word je daarvan op de hoogte gesteld via de app of e-mail. Door de Applicatie te blijven gebruiken, ga je akkoord met de gewijzigde voorwaarden.
              </p>
              <h2 className="font-bold text-sm text-[#09090B] mb-1">9. Toepasselijk recht en geschillen</h2>
              <p className="text-sm text-[#09090B] mb-5">
                  Op deze voorwaarden is uitsluitend Nederlands recht van toepassing. Geschillen worden bij voorkeur in onderling overleg opgelost. Lukt dat niet, dan worden geschillen voorgelegd aan de bevoegde rechter in het arrondissement waar Reckers & Co is gevestigd.
              </p>
              <h2 className="font-bold text-sm text-[#09090B] mb-1">10. Contact</h2>
              <p className="text-sm text-[#09090B] mb-0">
                  Heb je vragen over deze voorwaarden? Neem dan contact met ons op:<br/>
                  Reckers & Co<br/>
                  Rietveld-erf 103, Dordrecht, Nederland<br/>
                  E-mail: info@reckersco.nl<br/>
                  Website: www.reckersco.nl
              </p>
            </div>
          </div>
        </div>
      </div>
      {/* Footer */}
      <div className="w-full flex justify-center items-center">
        <p className="font-medium text-sm leading-5 text-center text-[#71717A]">
          © 2025 Bol Expertise. Alle rechten voorbehouden.
        </p>
      </div>
    </div>
  );
};

export default TermsAndConditions; 