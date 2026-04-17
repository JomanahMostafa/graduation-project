"use client";

import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { SignupProvider } from "@/contexts/SignupContext";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || ""
);

export default function SignupLayout({ children }) {
  return (
    <SignupProvider>
      <Elements stripe={stripePromise}>
        {children}
      </Elements>
    </SignupProvider>
  );
}
