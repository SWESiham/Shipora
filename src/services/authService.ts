import {api} from './api';
import type { SignUp, VerifyOtp, VerifyOtpRes, ResendOtp } from '../types/auth.types';
const REGISTER = import.meta.env.VITE_FLOW_REGISTER_ID;
const VERIFY = import.meta.env.VITE_FLOW_VERIFY_OTP_ID;

export const register = async(payload:SignUp) => {
  const res = await api.post(`/flows/trigger/${REGISTER}`,{action:'register',...payload});
  return res.data;
}

export const verify = async (payload: VerifyOtp):Promise<VerifyOtpRes> => {
  const res = await api.post<VerifyOtpRes>(`/flows/trigger/${VERIFY}`, payload);
  return res.data;
}

export const resendOTP = async (payload:ResendOtp) => {
  const res = await api.post(`/flows/trigger/${REGISTER}`, {
    action: 'resend',
    ...payload,
  });
  return res.data;
}
