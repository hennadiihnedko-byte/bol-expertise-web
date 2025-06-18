
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface CalendarBookingProps {
  onBack: () => void;
  onConfirm: () => void;
}

export const CalendarBooking = ({ onBack, onConfirm }: CalendarBookingProps) => {
  const [selectedDate, setSelectedDate] = useState(24);
  const [selectedTime, setSelectedTime] = useState("Hele dag (9:00 - 17:00)");

  const timeSlots = [
    "Hele dag (9:00 - 17:00)",
    "9:00 - 12:00",
    "12:00 - 15:00",
    "15:00 - 17:00"
  ];

  const generateCalendar = () => {
    const days = [];
    const daysInMonth = 31;
    const startDay = 4; // May 1st starts on Thursday (0 = Sunday)
    
    // Add empty cells for days before the 1st
    for (let i = 0; i < startDay; i++) {
      days.push(
        <div key={`empty-${i}`} className="h-10 flex items-center justify-center text-muted-foreground">
          {30 - startDay + i + 1}
        </div>
      );
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const isSelected = day === selectedDate;
      const isToday = day === 24;
      
      days.push(
        <button
          key={day}
          onClick={() => setSelectedDate(day)}
          className={`h-10 flex items-center justify-center rounded-md text-sm font-medium transition-colors
            ${isSelected 
              ? 'bg-primary text-primary-foreground' 
              : isToday 
                ? 'bg-muted text-foreground' 
                : 'hover:bg-muted text-foreground'
            }`}
        >
          {day}
        </button>
      );
    }
    
    return days;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-6">
        <div className="mb-6">
          <Button variant="ghost" onClick={onBack} className="mb-6">
            <img 
              src="/arrow_left.svg" 
              alt="arrow_left" 
              className="w-90 h-90"
            />
          </Button>
          
          <div className="mb-6">
            <h1 className="text-2xl font-semibold mb-2">Afspraak plannen</h1>
            <p className="text-muted-foreground">
              Ga akkoord met de door AI voorgestelde datum waarop een beschikbare expert in jouw buurt is,
              of kies zelf een ander moment.
            </p>
          </div>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <button className="text-muted-foreground hover:text-foreground">
                ←
              </button>
              <CardTitle className="text-lg">24 Mei 2025</CardTitle>
              <button className="text-muted-foreground hover:text-foreground">
                →
              </button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1 mb-4">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                <div key={day} className="h-10 flex items-center justify-center text-sm font-medium text-muted-foreground">
                  {day}
                </div>
              ))}
              {generateCalendar()}
            </div>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Beschikbare tijdvakken</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {timeSlots.map((slot) => (
                <button
                  key={slot}
                  onClick={() => setSelectedTime(slot)}
                  className={`p-3 rounded-lg border text-sm font-medium transition-colors
                    ${selectedTime === slot
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-card border-border hover:bg-muted'
                    }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Button 
          onClick={onConfirm}
          className="w-full brand-gradient text-white" 
          size="lg"
        >
          Bevestig afspraak
        </Button>

        <div className="text-center text-xs text-muted-foreground mt-8">
          © 2025 Bol Expertise. Alle rechten voorbehouden.
        </div>
      </div>
    </div>
  );
};