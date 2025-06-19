import { Button } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";
import { Calendar } from "@/components/ui/calendar";
import { useState, useEffect } from "react";
import { format, addDays, isBefore, startOfDay } from "date-fns";
import { nl } from "date-fns/locale";
import { Logo } from "@/components/Logo";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { useToast } from "@/components/ui/use-toast";
import { X, Trash2 } from "lucide-react";
import { useUser } from "@/contexts/UserContext";

const timeSlots = [
  "Hele dag (9:00 - 17:00)",
  "9:00 - 12:00",
  "12:00 - 15:00",
  "15:00 - 17:00"
];

const EditAppointment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [appointmentData, setAppointmentData] = useState<any>(null);
  // Track the currently displayed month in the calendar
  const [dateState, setDateState] = useState(new Date());
  const { userData } = useUser();

  useEffect(() => {
    // Get appointment data from navigation state
    if (location.state?.appointment) {
      const appointment = location.state.appointment;
      setAppointmentData(appointment);
      // Fix date handling by adding timezone offset
      const [year, month, day] = appointment.date.split('-').map(Number);
      const date = new Date(year, month - 1, day);
      setDate(date);
      setSelectedTime(appointment.time);
    } else {
      // If no appointment data, redirect back to dashboard
      navigate('/dashboard');
    }
  }, [location.state, navigate]);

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
    } catch (error) {
      console.error('Error checking user profile:', error);
      navigate('/verify');
    }
  };

  const sendAppointmentEmail = async (subject: string, html: string) => {
    try {
      await fetch("http://localhost:3000/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, html }),
      });
    } catch (error) {
      console.error("Error sending email:", error);
    }
  };

  const handleSubmit = async () => {
    if (!date || !selectedTime || !appointmentData) {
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
      const updatedAppointmentData = {
        ...appointmentData,
        date: format(date, 'yyyy-MM-dd'),
        time: selectedTime,
        day: format(date, 'EEEE', { locale: nl }).slice(0, 2).toUpperCase(),
        updatedAt: new Date().toISOString()
      };

      await updateDoc(doc(db, 'appointments', appointmentData.id), updatedAppointmentData);

      const dayShort = format(date!, 'EEE', { locale: nl }).toLowerCase();
      const dayNum = format(date!, 'd MMM', { locale: nl });
      const origDate = new Date(appointmentData.date);
      const origDayShort = format(origDate, 'EEE', { locale: nl }).toLowerCase();
      const origDayNum = format(origDate, 'd MMM', { locale: nl });
      const subject = `Afspraak gewijzigd: ${updatedAppointmentData.quantity} x ${updatedAppointmentData.service}, ${userData?.firstName || ''} ${userData?.lastName || ''}, ${userData?.companyName || ''}, ${userData?.cityAddress || ''}, ${dayShort} ${dayNum}, ${updatedAppointmentData.time}`;
      await sendAppointmentEmail(
        subject,
        `<p><b>Datum:</b> ${dayShort} ${dayNum}</p>
        <p><b>Tijd:</b> ${updatedAppointmentData.time}</p>
        <p><b>Product:</b> ${updatedAppointmentData.service}</p>
        <p><b>Aantal:</b> ${updatedAppointmentData.quantity}</p>
        <h2>Gebruikersinformatie</h2>
        <p><b>Naam:</b> ${userData?.firstName || ''} ${userData?.lastName || ''}</p>
        <p><b>Bedrijfsnaam:</b> ${userData?.companyName || ''}</p>
        <p><b>Telefoon:</b> ${userData?.phoneCode || ''} ${userData?.phone || ''}</p>
        <p><b>Adres:</b> ${userData?.streetAddress || ''}, ${userData?.postalCodeAddress || ''}, ${userData?.cityAddress || ''}</p>
        <p><b>Land:</b> Nederland</p>
        <h2>Originele Afspraak</h2>
        <p><b>Datum:</b> ${origDayShort} ${origDayNum}</p>
        <p><b>Tijd:</b> ${appointmentData.time}</p>`
      );

      toast({
        title: "Afspraak bijgewerkt",
        description: "Je afspraak is succesvol bijgewerkt.",
      });

      navigate('/dashboard');
    } catch (error) {
      console.error('Error updating appointment:', error);
      toast({
        variant: "destructive",
        title: "Fout bij bijwerken afspraak",
        description: "Er is een fout opgetreden bij het bijwerken van je afspraak.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!appointmentData) return;

    setIsLoading(true);
    try {
      await deleteDoc(doc(db, 'appointments', appointmentData.id));

      // Send email notification for delete
      const user = auth.currentUser;
      const dayShort = format(new Date(appointmentData.date), 'EEE', { locale: nl }).toLowerCase();
      const dayNum = format(new Date(appointmentData.date), 'd MMM', { locale: nl });
      const origDate = new Date(appointmentData.date);
      const origDayShort = format(origDate, 'EEE', { locale: nl }).toLowerCase();
      const origDayNum = format(origDate, 'd MMM', { locale: nl });
      const subject = `Afspraak geannuleerd: ${appointmentData.quantity} x ${appointmentData.service}, ${userData?.firstName || ''} ${userData?.lastName || ''}, ${userData?.companyName || ''}, ${userData?.cityAddress || ''}, ${dayShort} ${dayNum}, ${appointmentData.time}`;
      await sendAppointmentEmail(
        subject,
        `<p><b>Datum:</b> ${dayShort} ${dayNum}</p>
        <p><b>Tijd:</b> ${appointmentData.time}</p>
        <p><b>Product:</b> ${appointmentData.service}</p>
        <p><b>Aantal:</b> ${appointmentData.quantity}</p>
        <h2>Gebruikersinformatie</h2>
        <p><b>Naam:</b> ${userData?.firstName || ''} ${userData?.lastName || ''}</p>
        <p><b>Bedrijfsnaam:</b> ${userData?.companyName || ''}</p>
        <p><b>Telefoon:</b> ${userData?.phoneCode || ''} ${userData?.phone || ''}</p>
        <p><b>Adres:</b> ${userData?.streetAddress || ''}, ${userData?.postalCodeAddress || ''}, ${userData?.cityAddress || ''}</p>
        <p><b>Land:</b> Nederland</p>
        <h2>Originele Afspraak</h2>
        <p><b>Datum:</b> ${origDayShort} ${origDayNum}</p>
        <p><b>Tijd:</b> ${appointmentData.time}</p>`
      );

      toast({
        title: "Afspraak verwijderd",
        description: "Je afspraak is succesvol verwijderd.",
      });

      navigate('/dashboard');
    } catch (error) {
      console.error('Error deleting appointment:', error);
      toast({
        variant: "destructive",
        title: "Fout bij verwijderen afspraak",
        description: "Er is een fout opgetreden bij het verwijderen van je afspraak.",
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
        
        <div className="flex flex-col items-start px-4 sm:px-8 md:px-16 py-6 sm:py-10 gap-6 sm:gap-8 w-full max-w-[768px] bg-white shadow-sm rounded-[24px]">
          <div className="flex flex-col justify-center items-start p-0 gap-6 sm:gap-8 w-full">
            <div className="flex justify-between items-center w-full h-10">
              <Button 
                variant="ghost"
                className="flex flex-row justify-center items-center p-2 gap-2 w-10 h-10 bg-[#F4F4F5] rounded-[6px]"
                onClick={() => navigate(-1)}
              >
                <img 
                  src="/arrow_left.svg" 
                  alt="arrow_left" 
                  className="w-5 h-5 sm:w-6 sm:h-6"
                />
              </Button>
              <Button
                variant="ghost"
                className="flex flex-row justify-center items-center p-2 gap-2 w-10 h-10 bg-[#F4F4F5] rounded-[6px] text-red-500 hover:text-red-600 hover:bg-red-50"
                onClick={() => setShowDeleteDialog(true)}
              >
                <Trash2 className="w-5 h-5" />
              </Button>
            </div>

            <div className="flex flex-col items-start p-0 gap-6 sm:gap-8 w-full">
              <div className="flex flex-col items-start p-0 gap-4 sm:gap-6 w-full">
                <div className="flex flex-col items-start p-0 gap-2 w-full">
                  <h1 className="w-full font-medium font-bold text-xl sm:text-2xl leading-7 sm:leading-8 text-[#09090B]">
                    {appointmentData ? (() => {
                      const [year, month, day] = appointmentData.date.split('-').map(Number);
                      const date = new Date(year, month - 1, day);
                      return `${date.getDate()} ${date.toLocaleString('nl-NL', { month: 'long' })}, ${appointmentData.time}`;
                    })() : 'Afspraak bewerken'}
                  </h1>
                  <p className="w-full font-medium text-base sm:text-lg leading-6 text-[#09090B]">
                    {appointmentData?.service}
                  </p>
                  <p className="w-full font-medium text-sm leading-5 text-[#71717A]">Verwijder uw afspraak rechts boven of kies een ander moment.</p>
                </div>

                <div className="flex flex-col justify-center items-center p-2 sm:p-4 gap-2 w-full bg-[#F9FAFB] rounded-[16px]">
                  <div className="flex flex-col items-start p-3 sm:p-6 gap-4 w-full max-w-[350px] bg-white border border-[#E4E4E7] rounded-[6px]">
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
                        className={`font-medium text-sm leading-5 ${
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
                className="flex flex-row justify-center items-center px-8 py-2 gap-2 w-full h-11 bg-[#3730A3] rounded-[6px] text-white font-medium text-sm leading-5"
                onClick={() => setShowConfirmDialog(true)}
                disabled={!date || !selectedTime || isLoading || !isDateValidForBooking(date)}
              >
                {isLoading ? "Bezig met verwerken..." : "Opslaan"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 p-4">
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg w-full max-w-[425px] h-auto min-h-[148px] flex flex-col items-end gap-4">
            <div className="flex flex-col items-start gap-1.5 w-full">
              <h2 className="text-lg font-semibold text-[#18181B]">Afspraak bevestigen</h2>
              <p className="text-sm text-[#71717A]">Weet je zeker dat je deze wijzigingen wilt opslaan?</p>
            </div>
            <div className="flex flex-row gap-4">
              <Button 
                variant="outline" 
                onClick={() => setShowConfirmDialog(false)}
                className="bg-[#F4F4F5] text-[#18181B]"
              >
                Annuleren
              </Button>
              <Button 
                variant="default" 
                onClick={() => {
                  setShowConfirmDialog(false);
                  handleSubmit();
                }}
                className="bg-[#3730A3] text-white"
              >
                Bevestigen
              </Button>
            </div>
            <button 
              className="absolute top-4 right-4"
              onClick={() => setShowConfirmDialog(false)}
            >
              <X className="w-4 h-4 text-[#18181B]" />
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {showDeleteDialog && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 p-4">
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg w-full max-w-[425px] h-auto min-h-[148px] flex flex-col items-end gap-4">
            <div className="flex flex-col items-start gap-1.5 w-full">
              <h2 className="text-lg font-semibold text-[#18181B]">Afspraak verwijderen</h2>
              <p className="text-sm text-[#71717A]">Weet je zeker dat je deze afspraak wilt verwijderen?</p>
            </div>
            <div className="flex flex-row gap-4">
              <Button 
                variant="outline" 
                onClick={() => setShowDeleteDialog(false)}
                className="bg-[#F4F4F5] text-[#18181B]"
              >
                Annuleren
              </Button>
              <Button 
                variant="destructive" 
                onClick={() => {
                  setShowDeleteDialog(false);
                  handleDelete();
                }}
                className="bg-red-500 text-white hover:bg-red-600"
              >
                Verwijderen
              </Button>
            </div>
            <button 
              className="absolute top-4 right-4"
              onClick={() => setShowDeleteDialog(false)}
            >
              <X className="w-4 h-4 text-[#18181B]" />
            </button>
          </div>
        </div>
      )}

      <div className="w-full flex justify-center items-center mt-4 sm:mt-8">
        <p className="font-medium text-sm leading-5 text-center text-[#71717A]">
          © 2025 Bol Expertise. Alle rechten voorbehouden.
        </p>
      </div>
    </div>
  );
};

export default EditAppointment; 