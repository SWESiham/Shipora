import {api} from './api';
import type { SignUp, VerifyOtp, VerifyOtpRes, ResendOtp, loginData } from '../types/auth.types';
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

export const login = async(payload:loginData)=>{
  const res = await api.post('/auth/login', payload);
  return res.data.data;  // token in it ?
}

export const requsetPassword = async (email:string)=> {
  const reset_url = `${window.location.origin}/reset-password`;
  const res = await api.post('/auth/password/request', { email, reset_url });
  return res.data;
}

export const resetPassword = async (token: string, password: string) => {
  const res = await api.post('/auth/password/reset',{token, password})
  return res.data;
}