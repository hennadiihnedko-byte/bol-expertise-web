import { useNavigate } from "react-router-dom";
import { PasswordResetSuccessCard } from "@/components/PasswordResetSuccessCard";

const PasswordResetSuccess = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate("/forgot-password");
  };

  const handleToLogin = () => {
    navigate("/");
  };

  const handleResend = () => {
    // Here you would typically trigger the resend email functionality
    // For now, we'll just show an alert
    alert("Reset link has been resent!");
  };

  return <PasswordResetSuccessCard onBack={handleBack} onToLogin={handleToLogin} onResend={handleResend} />;
};

export default PasswordResetSuccess; 