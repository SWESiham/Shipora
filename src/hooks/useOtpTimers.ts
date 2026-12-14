import { useState, useEffect, useCallback } from 'react';

export function useOtpTimers(otpDuration = 180, resendDuration = 30) {
  const [otpSeconds, setOtpSeconds] = useState(otpDuration);
  const [resendSeconds, setResendSeconds] = useState(resendDuration);

  useEffect(() => {
    if (otpSeconds <= 0 && resendSeconds <= 0) return;

    const interval = setInterval(() => {
      setOtpSeconds((prev) => (prev > 0 ? prev - 1 : 0));
      setResendSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [otpSeconds, resendSeconds]);

  const resetTimers = useCallback(() => {
    setOtpSeconds(otpDuration);
    setResendSeconds(resendDuration);
  }, [otpDuration, resendDuration]);

  const minutes = String(Math.floor(otpSeconds / 60)).padStart(2, '0');
  const seconds = String(otpSeconds % 60).padStart(2, '0');

  return {
    formattedOtpTime: `${minutes}:${seconds}`,
    isOtpExpired: otpSeconds === 0,
    resendSeconds,
    canResend: resendSeconds === 0,
    resetTimers,
  };
}