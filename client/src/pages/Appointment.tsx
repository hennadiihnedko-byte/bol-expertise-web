import { Button } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";
import { Calendar } from "@/components/ui/calendar";
import { useState, useEffect } from "react";
import { format, addDays, isBefore, startOfDay } from "date-fns";
import { nl } from "date-fns/locale";
import { Logo } from "@/components/Logo";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, collection, addDoc } from "firebase/firestore";
import { useToast } from "@/components/ui/use-toast";
import { X } from "lucide-react";
import { useUser } from "@/contexts/UserContext";

const timeSlots = [
  "Hele dag (9:00 - 17:00)",
  "9:00 - 12:00",
  "12:00 - 15:00",
  "15:00 - 17:00"
];

const getDefaultDate = () => {
  let defaultDate = addDays(new Date(), 2);
  // 0 = Sunday, 6 = Saturday
  while (defaultDate.getDay() === 0 || defaultDate.getDay() === 6) {
    defaultDate = addDays(defaultDate, 1);
  }
  return defaultDate;
};

const Appointment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [date, setDate] = useState<Date | undefined>(getDefaultDate());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [serviceData, setServiceData] = useState<{ quantity: number; service: string } | null>(null);
  const { userData } = useUser();

  // Track the currently displayed month in the calendar
  const [dateState, setDateState] = useState(getDefaultDate());

  useEffect(() => {
    // Get service data from navigation state
    if (location.state) {
      setServiceData(location.state as { quantity: number; service: string });
    } else {
      // If no service data, redirect back to service selection
      navigate('/service-select');
    }
  }, [location.state, navigate]);

  // When date changes, set default timeslot to 'Hele dag (9:00 - 17:00)'
  useEffect(() => {
    if (date) {
      setSelectedTime("Hele dag (9:00 - 17:00)");
    }
  }, [date]);

  const checkUserProfile = async () => {
    const user = auth.currentUser;
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (!userDoc.exists()) {
        navigate('/verify');
        return;
      }
      navigate('/dashboard');
    } catch (error) {
      console.error('Error checking user profile:', error);
      navigate('/verify');
    }
  };

  const sendAppointmentEmail = async (appointmentData: any) => {
    if (!userData) return;
    const dayShort = format(date!, 'EEE', { locale: nl }).toLowerCase();
    const dayNum = format(date!, 'd MMM', { locale: nl });
    const subject = `Nieuwe afspraak: ${appointmentData.quantity} x ${appointmentData.service}, ${userData.firstName} ${userData.lastName}, ${userData.companyName}, ${userData.cityAddress}, ${dayShort} ${dayNum}, ${appointmentData.time}`;
    try {
      await fetch("http://localhost:3000/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          html: `
            <h2>Nieuwe Afspraak Details</h2>
            <p><b>Datum:</b> ${dayShort} ${dayNum}</p>
            <p><b>Tijd:</b> ${appointmentData.time}</p>
            <p><b>Product:</b> ${appointmentData.service}</p>
            <p><b>Aantal:</b> ${appointmentData.quantity}</p>
            <h2>Gebruikersinformatie</h2>
            <p><b>Naam:</b> ${userData.firstName} ${userData.lastName}</p>
            <p><b>Bedrijfsnaam:</b> ${userData.companyName}</p>
            <p><b>Telefoon:</b> ${userData.phoneCode} ${userData.phone}</p>
            <p><b>Adres:</b> ${userData.streetAddress}, ${userData.postalCodeAddress}, ${userData.cityAddress}</p>
            <p><b>Land:</b> Nederland</p>
          `
        }),
      });
    } catch (error) {
      console.error("Error sending email:", error);
    }
  };

  const handleSubmit = async () => {
    if (!date || !selectedTime || !serviceData) {
      toast({
        variant: "destructive",
        title: "Fout",
        description: "Selecteer een datum en tijd voor je afspraak.",
      });
      return;
    }

    const user = auth.currentUser;
    if (!user) {
      navigate('/login');
      return;
    }

    setIsLoading(true);
    try {
      const appointmentData = {
        userId: user.uid,
        date: format(date, 'yyyy-MM-dd'),
        time: selectedTime,
        service: serviceData.service,
        quantity: serviceData.quantity,
        status: 'upcoming',
        day: format(date, 'EEEE', { locale: nl }).slice(0, 2).toUpperCase(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'appointments'), appointmentData);
      await sendAppointmentEmail(appointmentData);

      toast({
        title: "Afspraak gemaakt",
        description: "Je afspraak is succesvol ingepland.",
      });

      navigate('/dashboard');
    } catch (error) {
      console.error('Error creating appointment:', error);
      toast({
        variant: "destructive",
        title: "Fout bij maken afspraak",
        description: "Er is een fout opgetreden bij het maken van je afspraak.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const isDateDisabled = (date: Date) => {
    const day = date.getDay();
    return day === 0 || day === 6; // Only disable weekends
  };

  const isDateInPastOrNearFuture = (date: Date) => {
    const today = startOfDay(new Date());
    const tomorrow = addDays(today, 1);
    return isBefore(date, today) || // Past dates
           date.getTime() === today.getTime() || // Today
           date.getTime() === tomorrow.getTime(); // Tomorrow
  };

  const isDateValidForBooking = (date: Date | undefined) => {
    if (!date) return false;
    return !isDateDisabled(date) && !isDateInPastOrNearFuture(date);
  };

  // Helper to check if a date is in the current displayed month
  const isDateInCurrentMonth = (date: Date) => {
    if (!date) return false;
    const calendarMonth = (dateToCheck: Date) => dateToCheck.getMonth();
    const calendarYear = (dateToCheck: Date) => dateToCheck.getFullYear();
    // Use the currently selected date as the displayed month
    if (!date) return false;
    return (
      calendarMonth(date) === calendarMonth(dateState) &&
      calendarYear(date) === calendarYear(dateState)
    );
  };

  return (
    <div className="relative min-h-screen w-screen bg-[#F9FAFB]">
      <div className="flex flex-col items-center justify-center min-h-screen py-4 sm:py-8">
        <div className="w-[140px] sm:w-[180px] h-[54px] sm:h-[70px] mb-4 sm:mb-8 hidden sm:block">
          <Logo />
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
                  <h1 className="w-full font-medium font-bold text-xl sm:text-2xl leading-8 text-[#09090B]">Afspraak plannen</h1>
                  <p className="w-full font-medium text-sm leading-5 text-[#71717A]">Ga akkoord met de door AI voorgestelde datum waarop een beschikbare expert in jouw buurt is, of kies zelf een ander moment.</p>
                </div>

                <div className="flex flex-col justify-center items-center p-2 sm:p-4 gap-2 w-full bg-[#F9FAFB] rounded-[16px]">
                  <div className="flex flex-col items-start p-4 sm:p-6 gap-4 w-full max-w-[350px] bg-white border border-[#E4E4E7] rounded-[6px]">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      locale={nl}
                      className="w-full"
                      disabled={(d) =>
                        isDateDisabled(d) ||
                        isDateInPastOrNearFuture(d) ||
                        !isDateInCurrentMonth(d)
                      }
                      month={dateState}
                      onMonthChange={setDateState}
                      modifiers={{ past: (d) => isDateInPastOrNearFuture(d) }}
                      modifiersStyles={{ past: { color: '#71717A' } }}
                    />
                  </div>
                </div>

                <div className="flex flex-col items-start p-0 gap-4 w-full">
                  <h3 className="w-full font-medium font-semibold text-base leading-6 text-[#09090B]">
                    Beschikbare tijdvakken
                  </h3>
                  <div className="flex flex-row flex-wrap gap-2">
                    {timeSlots.map((time) => (
                      <Button
                        key={time}
                        variant={selectedTime === time ? "default" : "outline"}
                        className={`font-medium font-medium text-sm leading-5 ${
                          selectedTime === time 
                            ? "bg-[#09090B] text-white" 
                            : "bg-white text-[#09090B] border-[#E4E4E7]"
                        } ${!isDateValidForBooking(date) ? "opacity-50 cursor-not-allowed" : ""}`}
                        onClick={() => setSelectedTime(time)}
                        disabled={!isDateValidForBooking(date)}
                      >
                        {time}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              <Button 
                className="flex flex-row justify-center items-center p-2 gap-2 w-full h-11 bg-[#3730A3] rounded-md text-white font-medium font-medium text-sm leading-5"
                onClick={handleSubmit}
                disabled={!date || !selectedTime || isLoading || !isDateValidForBooking(date)}
              >
                <span className="w-full h-5 font-medium text-sm leading-5 text-white">Afspraak bevestigen</span>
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

export default Appointment; 