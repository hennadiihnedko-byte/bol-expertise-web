import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { useToast } from '@/components/ui/use-toast';
import { onAuthStateChanged } from 'firebase/auth';

type UserData = {
  firstName: string;
  lastName: string;
  companyName: string;
  email: string;
  phone: string;
  phoneCode: string;
  streetAddress: string;
  cityAddress: string;
  postalCodeAddress: string;
  inspectionAddress: string;
  receiveEmails: boolean;
  createdAt: string;
  updatedAt: string;
};

type UserContextType = {
  userData: UserData | null;
  loading: boolean;
  refreshUserData: () => Promise<void>;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchUserData = async (userId: string) => {
    try {
      console.log('Fetching user data for ID:', userId);
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      
      if (userDoc.exists()) {
        const data = userDoc.data() as UserData;
        console.log('User data fetched:', data);
        setUserData(data);
      } else {
        console.log('No user document found');
        setUserData(null);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      toast({
        title: "Error",
        description: `Failed to fetch user data: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const refreshUserData = async () => {
    const user = auth.currentUser;
    if (!user) {
      setUserData(null);
      return;
    }
    setLoading(true);
    await fetchUserData(user.uid);
  };

  useEffect(() => {
    console.log('Setting up auth state listener');
    
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      console.log('Auth state changed:', user?.uid);
      
      if (!user) {
        console.log('No user, clearing data');
        setUserData(null);
        setLoading(false);
        return;
      }

      // Set up real-time listener for user data changes
      const userRef = doc(db, 'users', user.uid);
      console.log('Setting up listener for user:', user.uid);
      
      const unsubscribeSnapshot = onSnapshot(userRef, (doc) => {
        console.log('Snapshot received:', doc.exists());
        if (doc.exists()) {
          const data = doc.data() as UserData;
          console.log('User data from snapshot:', data);
          setUserData(data);
        } else {
          console.log('No user data in snapshot');
          setUserData(null);
        }
        setLoading(false);
      }, (error) => {
        console.error('Error in user data listener:', error);
        toast({
          title: "Error",
          description: "Failed to sync user data",
          variant: "destructive",
        });
        setLoading(false);
      });

      return () => {
        console.log('Cleaning up snapshot listener');
        unsubscribeSnapshot();
      };
    });

    // Cleanup auth state listener on unmount
    return () => {
      console.log('Cleaning up auth state listener');
      unsubscribeAuth();
    };
  }, []);

  return (
    <UserContext.Provider value={{ userData, loading, refreshUserData }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
} 