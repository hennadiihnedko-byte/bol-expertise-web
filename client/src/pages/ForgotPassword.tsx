import { useNavigate } from "react-router-dom";
import { ForgotPasswordCard } from "@/components/ForgotPasswordCard";
import { PasswordResetSuccessCard } from "@/components/PasswordResetSuccessCard";
import { useState } from "react";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [showSuccess, setShowSuccess] = useState(false);
  const [resetEmail, setResetEmail] = useState("");

  const handleBack = () => {
    if (showSuccess) {
      setShowSuccess(false);
    } else {
      navigate("/");
    }
  };

  const handleSuccess = (email: string) => {
    setResetEmail(email);
    setShowSuccess(true);
  };

  const handleToLogin = () => {
    navigate("/");
  };

  const handleResend = () => {
    // This will trigger the resend functionality in PasswordResetSuccessCard
    setShowSuccess(false);
    setShowSuccess(true);
  };

  return showSuccess ? (
    <PasswordResetSuccessCard
      onBack={handleBack}
      onToLogin={handleToLogin}
      onResend={handleResend}
      email={resetEmail}
    />
  ) : (
    <ForgotPasswordCard onBack={handleBack} onSuccess={handleSuccess} />
  );
};

export default ForgotPassword; 