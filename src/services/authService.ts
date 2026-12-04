import {api} from './api';
import type { SignUp } from '../types/auth.types';
const REGISTER = import.meta.env.VITE_FLOW_REGISTER_ID;

export const register = async(payload:SignUp) => {
const domain = payload.email.split('@')[1].split('.')[0];
const company_name = domain.charAt(0).toUpperCase() + domain.slice(1);
  const res = await api.post(`/flows/trigger/${REGISTER}`,{...payload,company_name});
  return res.data;
}
