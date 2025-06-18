
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface AppointmentCardProps {
  date: string;
  time: string;
  service: string;
  location: string;
  status: 'upcoming' | 'scheduled' | 'completed';
  isSmall?: boolean;
}

export const AppointmentCard = ({ 
  date, 
  time, 
  service, 
  location, 
  status, 
  isSmall = false 
}: AppointmentCardProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
      case 'scheduled':
        return 'bg-green-100 text-green-800 hover:bg-green-200';
      case 'completed':
        return 'bg-gray-100 text-gray-800 hover:bg-gray-200';
      default:
        return 'bg-blue-100 text-blue-800 hover:bg-blue-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'upcoming':
      case 'scheduled':
        return 'Gepland';
      case 'completed':
        return 'Bezichtigd';
      default:
        return 'Gepland';
    }
  };

  if (isSmall) {
    return (
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded font-medium">
              MEI
            </div>
            <Badge className={getStatusColor(status)}>
              {getStatusText(status)}
            </Badge>
          </div>
          <div className="text-lg font-semibold mb-1">{date}</div>
          <div className="text-sm text-muted-foreground mb-2">{time}</div>
          <div className="text-sm font-medium mb-1">{service}</div>
          <div className="text-xs text-muted-foreground flex items-center">
            📍 {location}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
              🚗
            </div>
            <div>
              <h3 className="font-semibold text-lg">{service}</h3>
              <p className="text-sm text-muted-foreground">{date} {time}</p>
              <p className="text-sm text-muted-foreground">{time}</p>
            </div>
          </div>
          <Badge className={getStatusColor(status)}>
            {getStatusText(status)}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
};
