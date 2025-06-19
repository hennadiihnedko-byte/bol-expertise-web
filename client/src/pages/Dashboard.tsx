import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { auth, db } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/components/ui/use-toast";
import { Calendar, FileText, Icon, MapPin, X } from "lucide-react";
import { useEffect, useState } from "react";
import { collection, query, where, doc, getDoc, onSnapshot } from "firebase/firestore";
import { useUser } from "@/contexts/UserContext";

type UserData = {
  firstName: string;
  lastName: string;
  companyName: string;
  email: string;
  phone: string;
  phoneCode: string;
  inspectionAddress: string;
  cityAddress: string;
  receiveEmails: boolean;
  createdAt: string;
  updatedAt: string;
};

type Appointment = {
  id: string;
  date: string;
  time: string;
  service: string;
  status: "upcoming" | "completed" | "cancelled";
  month: string;
  day: string;
  userId: string;
  createdAt: string;
};

const EmptyDashboard = () => {
  const navigate = useNavigate();
  
  return (
    <div className="bg-white shadow-sm rounded-3xl p-4 sm:p-6 md:p-10 w-full max-w-[768px] mx-auto">
      <div className="flex flex-col justify-center items-start p-0 gap-6 w-full">
        {/* Upcoming Appointments Section */}
        <div className="flex flex-col items-start p-0 gap-4 w-full">
          <h2 className="w-full font-medium font-semibold text-lg sm:text-xl leading-6 text-[#09090B]">Aankomende afspraken</h2>
          <div className="flex flex-row items-start p-0 gap-4 w-full overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-[#E4E4E7] scrollbar-track-transparent">
            <div className="flex flex-row justify-center items-center p-3 gap-3 min-w-[277px] h-[96px] bg-[#F9FAFB] rounded-[6px]">
              <div className="flex flex-row items-center p-0 gap-1 w-[192px] h-6">
                <Calendar className="w-6 h-6 text-[#71717A]" />
                <span className="w-[164px] h-5 font-medium text-base leading-5 text-center text-[#71717A]">
                  Geen afspraken gepland
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* New Assignment Button */}
        <div className="flex flex-col items-start p-0 gap-3 w-full">
          <Button 
            className="flex flex-row justify-center items-center p-2 gap-2 w-full h-11 bg-[#3730A3] rounded-md flex-none order-0 self-stretch flex-grow-0"
            onClick={() => navigate('/service-select')}
          >
            <span className="w-[115px] h-5 font-medium text-base leading-5 text-white">Nieuwe opdracht</span>
          </Button>
        </div>

        {/* Dossiers Section */}
        <div className="flex flex-col items-start p-0 gap-4 w-full">
          <h2 className="w-full font-semibold text-lg sm:text-xl leading-6 text-[#09090B]">Opdrachten</h2>
          <div className="w-full h-[872px] overflow-y-auto space-y-4 pr-2 pb-4 scrollbar-thin scrollbar-thumb-[#E4E4E7] scrollbar-track-transparent">
            <div className="flex flex-col justify-center items-center p-0 gap-4 w-full h-[374px]">
              <div className="flex flex-row justify-center items-center p-1 gap-2 w-[72px] h-[72px] bg-[#F8FAFC] rounded-full">
                <FileText className="w-6 h-8 text-[#71717A]" />
              </div>
              <div className="flex flex-col items-center p-0 gap-1 w-full h-[48px]">
                <h3 className="w-full h-6 font-semibold text-lg leading-6 text-center text-[#71717A]">
                  Nog geen dossiers beschikbaar
                </h3>
                <p className="w-full h-5 font-normal text-base leading-5 text-center text-[#71717A]">
                  Hier zie je straks je dossiers.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Add date formatting function
const formatDate = (dateString: string) => {
  const months = [
    'Januari', 'Februari', 'Maart', 'April', 'Mei', 'Juni',
    'Juli', 'Augustus', 'September', 'Oktober', 'November', 'December'
  ];
  
  const [year, month, day] = dateString.split('-').map(Number);
  return `${day} ${months[month - 1]} ${year}`;
};

// Add a helper to format the phone number for display
const formatPhoneNumber = (phone: string, phoneCode: string) => {
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, "");
  // Remove leading country code if present
  let number = cleaned;
  if (number.startsWith(phoneCode.replace('+', ''))) {
    number = number.slice(phoneCode.length - 1);
  } else if (number.startsWith('0')) {
    number = number.slice(1);
  }
  return `${phoneCode} ${number}`;
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);
  const [allAppointments, setAllAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const { userData, loading: userLoading } = useUser();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setLoading(true);
        const user = auth.currentUser;
        
        if (!user) {
          console.log('No user logged in');
          setUpcomingAppointments([]);
          setAllAppointments([]);
          navigate('/login');
          return;
        }

        // Check if user data exists in Firestore
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (!userDoc.exists()) {
          console.log('No user data found, redirecting to verify page');
          navigate('/verify');
          return;
        }

        console.log('Fetching appointments for user:', user.uid);
        
        const appointmentsRef = collection(db, 'appointments');
        const q = query(
          appointmentsRef,
          where('userId', '==', user.uid)
        );

        // Set up real-time listener
        const unsubscribe = onSnapshot(q, (snapshot) => {
          const fetchedAppointments = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as Appointment[];
          
          // Sort upcoming appointments by date and time slots
          const sortedUpcomingAppointments = fetchedAppointments
            .filter(app => app.status === 'upcoming')
            .sort((a, b) => {
              // Create Date objects for comparison
              const [aYear, aMonth, aDay] = a.date.split('-').map(Number);
              const [bYear, bMonth, bDay] = b.date.split('-').map(Number);
              
              // Compare dates first
              if (aYear !== bYear) return aYear - bYear;
              if (aMonth !== bMonth) return aMonth - bMonth;
              if (aDay !== bDay) return aDay - bDay;
              
              // If dates are the same, compare time slots
              const getTimeSlotOrder = (timeSlot: string) => {
                if (timeSlot === 'Hele dag (9:00 - 17:00)') return 0;
                if (timeSlot === '9:00 - 12:00') return 1;
                if (timeSlot === '12:00 - 15:00') return 2;
                if (timeSlot === '15:00 - 17:00') return 3;
                return 4; // For any other time slots
              };

              return getTimeSlotOrder(a.time) - getTimeSlotOrder(b.time);
            });

          // Sort all appointments by createdAt
          const sortedAllAppointments = fetchedAppointments.sort((a, b) => {
            const dateA = new Date(a.createdAt || 0);
            const dateB = new Date(b.createdAt || 0);
            return dateB.getTime() - dateA.getTime(); // Most recent first
          });

          // Update states and session storage
          setUpcomingAppointments(sortedUpcomingAppointments);
          setAllAppointments(sortedAllAppointments);
          sessionStorage.setItem('upcomingAppointments', JSON.stringify(sortedUpcomingAppointments));
          sessionStorage.setItem('allAppointments', JSON.stringify(sortedAllAppointments));
        }, (error) => {
          console.error('Error in appointments listener:', error);
          toast({
            title: "Error",
            description: `Failed to update appointments: ${error instanceof Error ? error.message : 'Unknown error'}`,
            variant: "destructive",
          });
        });

        // Cleanup listener on component unmount
        return () => unsubscribe();
      } catch (error) {
        console.error('Error fetching appointments:', error);
        toast({
          title: "Error",
          description: `Failed to fetch appointments: ${error instanceof Error ? error.message : 'Unknown error'}`,
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    // Check session storage first
    const storedUpcomingAppointments = sessionStorage.getItem('upcomingAppointments');
    const storedAllAppointments = sessionStorage.getItem('allAppointments');
    if (storedUpcomingAppointments && storedAllAppointments) {
      setUpcomingAppointments(JSON.parse(storedUpcomingAppointments));
      setAllAppointments(JSON.parse(storedAllAppointments));
      setLoading(false);
    }

    fetchAppointments();
  }, [navigate, toast]);

  // Scroll to top on mount or when appointments are loaded
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [loading]);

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

  if (userLoading) {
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
        <div className="flex flex-row items-center p-0 gap-[42px] h-[46px]">
          <div className="flex items-center gap-[50px]">
            <img src="/Bol Expertise Logo 1.svg" alt="Bol Expertise Logo" className="w-[116px] h-[46px]" />
            <h1 className="hidden sm:block font-medium font-bold text-xl sm:text-2xl leading-8 text-[#09090B]">Dashboard</h1>
          </div>
        </div>
        <div className="flex flex-row items-center p-0 gap-4 sm:gap-8 w-auto sm:w-[238px] h-10">
          <div className="flex flex-row items-center justify-end pr-4 sm:pr-8 gap-3 w-auto sm:w-[87px] h-10">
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
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div className="flex flex-row items-center p-0 gap-3 w-auto sm:w-[150px] h-10 cursor-pointer">
                <div className="flex flex-row items-center justify-center w-10 h-10 bg-[#F8FAFC] rounded-full flex-shrink-0">
                  <img 
                    src="/DashBoard Avatar.svg" 
                    alt="User Avatar" 
                    className="w-10 h-10 object-contain"
                  />
                </div>
                <span className="hidden sm:block w-[100px] h-5 font-medium text-base leading-5 text-[#09090B] truncate">
                  {userData ? `${userData.firstName} ${userData.lastName}` : 'Profile'}
                </span>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[200px]">
              <DropdownMenuItem onClick={() => navigate('/profile')}>
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowLogoutDialog(true)}>
                Uitloggen
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="w-full max-w-[1440px] mx-auto px-4 py-8 mt-[94px]">
        {loading ? (
          <div className="flex justify-center items-center h-[721px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#3730A3]"></div>
          </div>
        ) : upcomingAppointments.length > 0 ? (
          <div className="bg-white shadow-sm rounded-3xl p-4 sm:p-6 md:p-10 w-full max-w-[768px] mx-auto">
            <div className="flex flex-col justify-center items-start p-0 gap-6 w-full">
              <div className="flex flex-col items-start p-0 gap-4 w-full">
                <h2 className="w-full font-medium font-semibold text-lg sm:text-xl leading-6 text-[#09090B]">Aankomende afspraken</h2>
                <div className="flex flex-row items-start p-0 gap-4 w-full overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-[#E4E4E7] scrollbar-track-transparent">
                  {upcomingAppointments.map((appointment) => (
                    <div 
                      key={appointment.id} 
                      className="box-border flex flex-row items-center p-3 gap-3 min-w-[277px] h-[96px] border border-[#E4E4E7] rounded-md flex-none order-0 flex-grow-0 cursor-pointer hover:border-[#3730A3] transition-colors"
                      onClick={() => navigate('/edit-appointment', { state: { appointment } })}
                    >
                      <div className="flex flex-row items-center p-0 gap-2 w-full h-[96px]">
                        <div className="flex flex-col items-center p-0 pb-1 gap-0.5 w-[45px] h-[72px] border border-[#E4E4E7] rounded flex-none order-0 flex-grow-0">
                          <div className="flex flex-row justify-center items-center p-0.5 px-2 gap-2 w-[45px] h-5 bg-[#3730A3] flex-none order-0 flex-grow-0">
                            <span className="w-[22px] h-4 font-medium text-xs leading-4 text-white flex-none order-0 flex-grow-0">
                              {new Date(appointment.date + 'T00:00:00').toLocaleString('en-US', { month: 'short' })}
                            </span>
                          </div>
                          <span className="w-[22px] h-7 font-semibold text-lg leading-7 text-center text-[#09090B] flex-none order-1 flex-grow-0">
                            {new Date(appointment.date + 'T00:00:00').getDate()}
                          </span>
                          <span className="w-[22px] h-4 font-medium text-xs leading-4 text-center text-[#71717A] flex-none order-2 flex-grow-0">
                            {appointment.day}
                          </span>
                        </div>
                        <div className="flex flex-col items-start p-0 gap-[7px] w-full h-[70px] flex-none order-1 flex-grow-1">
                          <span className="w-full h-5 font-medium text-base leading-5 text-[#3730A3] flex-none order-0 self-stretch flex-grow-0">
                            {appointment.service}
                          </span>
                          <span className="w-full h-5 font-normal text-base leading-5 text-[#09090B] flex-none order-1 self-stretch flex-grow-0">
                            {appointment.time}
                          </span>
                          <div className="flex flex-row items-center p-0 gap-1 w-[85px] h-4 flex-none order-2 flex-grow-0">
                            <MapPin className="w-4 h-4 text-[#71717A]" />
                            <span className="w-[65px] h-4 font-normal text-sm leading-4 text-[#71717A] flex-none order-1 flex-grow-0">
                              {userData?.cityAddress }
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col items-start p-0 gap-3 w-full">
                <Button 
                  className="flex flex-row justify-center items-center p-2 gap-2 w-full h-11 bg-[#3730A3] rounded-md flex-none order-0 self-stretch flex-grow-0"
                  onClick={() => navigate('/service-select')}
                >
                  <span className="w-[115px] h-5 font-medium text-base leading-5 text-white flex-none order-1 flex-grow-0">Nieuwe opdracht</span>
                </Button>
              </div>

              <div className="flex flex-col items-start p-0 gap-4 w-full">
                <h2 className="w-full font-medium font-semibold text-lg sm:text-xl leading-6 text-[#09090B] flex-none order-0 flex-grow-0">Opdrachten</h2>
                <div className="w-full h-[872px] overflow-y-auto space-y-4 pr-2 pb-4 scrollbar-thin scrollbar-thumb-[#E4E4E7] scrollbar-track-transparent">
                  {allAppointments.length > 0 ? (
                    allAppointments.map((appointment) => (
                      <div key={appointment.id} className="flex flex-row items-center p-0 pl-3 w-full h-auto min-h-[100px] border border-[#E4E4E7] rounded-md flex-none order-1 self-stretch flex-grow-0">
                        <div className="flex flex-row justify-center items-center p-1 gap-2 w-[60px] h-[60px] bg-[#F8FAFC] rounded-[104px] flex-none order-0 flex-grow-0">
                          <img 
                            src="/Car.svg" 
                            alt="Car" 
                            className="w-10 h-10"
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row items-start sm:items-center p-4 px-3 flex-1 min-h-[100px] gap-4">
                          <div className="flex flex-col items-start p-0 gap-2 flex-1">
                            <span className="w-full font-medium text-base leading-5 text-[#09090B] break-words">{appointment.service}</span>
                            <span className="w-full font-normal text-base leading-5 text-[#71717A] break-words">{appointment.time}</span>
                            <span className="w-full font-medium text-base leading-5 text-[#71717A] break-words">{formatDate(appointment.date)}</span>
                          </div>
                          <div className="flex flex-row sm:flex-col justify-start sm:justify-between items-start sm:items-end p-0 gap-2 flex-none">
                            <div className={`box-border flex flex-row justify-center items-center p-0.5 px-2.5 gap-2.5 w-[92px] h-6 rounded-full flex-none ${
                              appointment.status === 'upcoming' ? 'bg-[#A3E635]' : 'bg-[#E4E4E7]'
                            }`}>
                              <span className="flex items-center justify-center w-full h-full font-medium text-base leading-5 text-[#09090B]">
                                {appointment.status === 'upcoming' ? 'Geplanned' : 'Bezichtigd'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col justify-center items-center p-0 gap-4 w-full h-[374px]">
                      <div className="flex flex-row justify-center items-center p-1 gap-2 w-[72px] h-[72px] bg-[#F8FAFC] rounded-full">
                        <FileText className="w-6 h-8 text-[#71717A]" />
                      </div>
                      <div className="flex flex-col items-center p-0 gap-1 w-full h-[48px]">
                        <h3 className="w-full h-6 font-semibold text-lg leading-6 text-center text-[#71717A]">
                          Nog geen dossiers beschikbaar
                        </h3>
                        <p className="w-full h-5 font-normal text-base leading-5 text-center text-[#71717A]">
                          Hier zie je straks je dossiers.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <EmptyDashboard />
          </div>
        )}
      </div>

      {/* Logout Confirmation Dialog */}
      {showLogoutDialog && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg w-[90%] sm:w-[425px] h-auto sm:h-[148px] flex flex-col items-end gap-4">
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

      {/* Footer */}
      <div className="w-full flex justify-center items-center mt-8">
        <p className="font-medium text-sm leading-5 text-center text-[#71717A]">
          © 2025 Bol Expertise. Alle rechten voorbehouden.
        </p>
      </div>
    </div>
  );
};

export default Dashboard; 