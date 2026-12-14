export interface SignUp {
    first_name:string,
    last_name:string,
    email:string,
    phone:string,
    country:string,
    password:string,
}
export interface VerifyD {
  email: string;
  phone: string;
  password?: string;
}
export type VerifyChannel = 'email' | 'mobile';

export interface VerifyOtp {
    email: string,
    channel: VerifyChannel,
    code:string,
}
export interface ResendOtp {
    email: string;
    target: VerifyChannel;
    last_sent_at?: string;
}

export interface VerifyOtpRes {
  status: 'partial' | 'ACCOUNT_ACTIVATED';
  message?: string;
  next_channel?: VerifyChannel;
  mobile_otp?: string;
  user_id?: string;
  email?: string;
  company_id?: number;
  is_company_admin?: boolean;
}
export interface loginData {
    email:string;
    password: string;

}