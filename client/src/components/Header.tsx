import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Logo } from "./Logo";

interface HeaderProps {
  title: string;
  showProfile?: boolean;
  showBack?: boolean;
  onBack?: () => void;
  user?: {
    name: string;
    initials: string;
  };
}

export const Header = ({ title, showProfile = false, showBack = false, onBack, user }: HeaderProps) => {
  return (
    <header className="w-full bg-card border-b border-border px-6 py-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {showBack ? (
            <Button variant="ghost" size="icon" onClick={onBack}>
                               <img 
                    src="/arrow-left-from-bracket.svg" 
                    alt="arrow-left-from-bracket" 
                    className="w-90 h-90"
                  />
            </Button>
          ) : (
            <Logo />
          )}
        </div>
        
        <h1 className="text-xl font-semibold text-foreground hidden md:block">{title}</h1>
        
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm">
            FAQs
          </Button>
          {showProfile && user && (
            <div className="flex items-center space-x-2">
              <Avatar className="w-8 h-8">
                <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                  {user.initials}
                </AvatarFallback>
              </Avatar>
              <Button variant="ghost" size="sm">
                My profile
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};