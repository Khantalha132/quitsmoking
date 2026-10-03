import { Redirect } from "expo-router";

/** SMS OTP removed — Google Sign-In only. */
export default function PhoneAuthRemoved() {
  return <Redirect href="/auth-login" />;
}
