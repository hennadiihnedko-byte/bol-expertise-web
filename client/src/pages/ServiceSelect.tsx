import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

const services = [
  {
    id: "bpm",
    title: "BPM-taxatierapport",
    description: <p>Krijg een nauwkeurig en uitgebreid BPM-rapport met ingevuld belastingsformulier<br/> voor het importeren van voertuigen op basis van de actuele regelgeving</p>,
    icon: "/Service Icon 1.svg"
  },
  {
    id: "bpm-plus",
    title: "Taxatierapport camper",
    description: <p>Krijg een nauwkeurige BPM-schatting voor het importeren van campers op basis van<br/> de actuele regelgeving</p>,
    icon: "/Service Icon 2.svg"
  }
];

const ServiceSelect = () => {
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);

  const handleIncrement = () => {
    setQuantity(prev => prev + 1);
  };

  const handleDecrement = () => {
    setQuantity(prev => Math.max(1, prev - 1));
  };

  const handleNext = () => {
    navigate('/appointment', { 
      state: { 
        quantity,
        service: 'BPM-taxatierapport' // Since this is the only active service
      } 
    });
  };

  return (
    <div className="relative min-h-screen w-screen bg-[#F9FAFB]">
      <div className="flex flex-col items-center justify-center min-h-screen py-4 sm:py-8">
        <div className="w-[140px] sm:w-[180px] h-[54px] sm:h-[70px] mb-4 sm:mb-8 hidden sm:block">
          <img 
            src="/Bol Expertise Logo 1.svg" 
            alt="Bol Expertise Logo" 
            className="w-full h-full object-contain"
          />
        </div>
        
        <div className="flex flex-col items-start px-4 sm:px-8 md:px-16 py-6 sm:py-8 md:py-10 gap-6 sm:gap-8 w-full max-w-[768px] bg-white shadow-sm rounded-[24px]">
          <div className="flex flex-col justify-center items-start p-0 gap-6 sm:gap-8 w-full max-w-[640px]">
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

            <div className="flex flex-col items-start p-0 gap-6 sm:gap-8 w-full">
              <div className="flex flex-col items-start p-0 gap-6 w-full">
                <div className="flex flex-col items-start p-0 gap-2 w-full">
                  <h1 className="w-full font-medium font-bold text-xl sm:text-2xl leading-8 text-[#09090B]">Kies een dienst</h1>
                  <p className="w-full font-medium text-sm leading-5 text-[#71717A]">Je kunt meerdere rapporten aanvragen indien nodig</p>
                </div>

                <div className="flex flex-col items-start p-0 gap-4 w-full">
                  {services.map((service) => (
                    <div 
                      key={service.id}
                      className={`box-border flex flex-col items-start p-4 gap-3 w-full bg-white border-2 ${
                        service.id === "bpm-plus" ? "border-zinc-200" : "border-[#09090B]"
                      } rounded-lg`}
                    >
                      <div className="flex flex-col items-start p-0 gap-3 w-full">
                        <div className="flex flex-row justify-between items-center p-0 gap-3 w-full">
                          <div className={`flex flex-row justify-center items-center p-1 gap-2 w-[72px] h-[72px] ${
                            service.id === "bpm-plus" ? "bg-white" : "bg-[#F8FAFC]"
                          } rounded-full`}>
                            <img 
                              src={service.icon} 
                              alt={service.title} 
                              className="w-full h-full object-contain"
                            />
                          </div>
                          {service.id === "bpm" ? (
                            <div className="flex flex-row justify-center items-center p-0 gap-4 w-[166px] h-10">
                              <span className="w-[42px] h-[14px] font-medium text-sm leading-none text-[#71717A]">Aantal</span>
                              <div className="box-border flex flex-row items-center p-0 gap-1 w-[108px] h-10 bg-white border border-[#E4E4E7] rounded-[6px]">
                                <button 
                                  className="flex flex-row items-center justify-center p-2 gap-2 w-10 h-10 hover:bg-gray-100 rounded-l-[6px]"
                                  onClick={handleDecrement}
                                >
                                  -
                                </button>
                                <span className="flex flex-col justify-center items-center p-0 gap-2 w-5 h-7 font-medium font-semibold text-lg leading-7 text-[#09090B]">
                                  {quantity}
                                </span>
                                <button 
                                  className="flex flex-row items-center justify-center p-2 gap-2 w-10 h-10 hover:bg-gray-100 rounded-r-[6px]"
                                  onClick={handleIncrement}
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center w-[166px] h-10">
                              <div className="flex items-center justify-center px-3 py-2 bg-[#E4E4E7] rounded-full">
                                <span className="font-medium font-medium text-sm leading-5 text-[#71717A] whitespace-nowrap">Binnenkort beschikbaar</span>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col items-start p-0 gap-1 w-full">
                          <h3 className={`w-full font-medium font-semibold text-lg leading-7 ${
                            service.id === "bpm-plus" ? "text-zinc-500" : "text-[#09090B]"
                          }`}>{service.title}</h3>
                          <p className={`w-full font-medium text-base leading-6 ${
                            service.id === "bpm-plus" ? "text-zinc-400" : "text-[#71717A]"
                          }`}>{service.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Button 
                className="flex flex-row justify-center items-center p-2 gap-2 w-full h-11 bg-[#3730A3] rounded-md text-white font-medium font-medium text-sm leading-5"
                onClick={handleNext}
              >
                <span className="w-full h-5 font-medium text-sm leading-5 text-white">Volgende</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full flex justify-center items-center px-4 py-4">
        <p className="font-medium text-sm leading-5 text-center text-[#71717A]">
          © 2025 Bol Expertise. Alle rechten voorbehouden.
        </p>
      </div>
    </div>
  );
};

export default ServiceSelect; 