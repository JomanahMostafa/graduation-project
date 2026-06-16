/** EELU-HOTEL pricing plans — used by PricingPage and signup wizard Step 3 */
export const PLANS = [
  {
    id: "basic",
    nameKey: "basicName",
    descKey: "basicDesc",
    monthlyPrice: 29,
    annualPrice: 23,
    popular: false,
    stripeMonthlyPriceId: process.env.NEXT_PUBLIC_STRIPE_BASIC_MONTHLY,
    stripeAnnualPriceId: process.env.NEXT_PUBLIC_STRIPE_BASIC_ANNUAL,
    features: [
      "Up to 20 rooms",
      "Up to 5 staff accounts",
      "Reservation management",
      "Guest profiles",
      "Basic invoicing & billing",
      "Housekeeping task queue",
      "Email support",
    ],
  },
  {
    id: "pro",
    nameKey: "proName",
    descKey: "proDesc",
    monthlyPrice: 79,
    annualPrice: 63,
    popular: true,
    stripeMonthlyPriceId: process.env.NEXT_PUBLIC_STRIPE_PRO_MONTHLY,
    stripeAnnualPriceId: process.env.NEXT_PUBLIC_STRIPE_PRO_ANNUAL,
    features: [
      "Up to 100 rooms",
      "Up to 20 staff accounts",
      "Everything in Basic",
      "Revenue analytics dashboard",
      "Service catalog management",
      "Visual booking calendar",
      "Stripe payment integration",
      "Priority support",
    ],
  },
  {
    id: "enterprise",
    nameKey: "enterpriseName",
    descKey: "enterpriseDesc",
    monthlyPrice: 199,
    annualPrice: 159,
    popular: false,
    stripeMonthlyPriceId: process.env.NEXT_PUBLIC_STRIPE_ENTERPRISE_MONTHLY,
    stripeAnnualPriceId: process.env.NEXT_PUBLIC_STRIPE_ENTERPRISE_ANNUAL,
    features: [
      "Unlimited rooms",
      "Unlimited staff accounts",
      "Everything in Pro",
      "Custom reports & CSV export",
      "Dedicated account manager",
      "Custom SLA & uptime guarantee",
      "Custom integrations",
      "24/7 priority support",
    ],
  },
];

export const pricingFAQ = [
  {
    q: "Can I change my plan later?",
    a: "Yes. You can upgrade or downgrade your plan at any time from the Owner Dashboard. Changes take effect on your next billing cycle.",
  },
  {
    q: "Is there a free trial?",
    a: "Every plan includes a 14-day free trial — no credit card required. You only pay when you decide to continue.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept all major credit and debit cards via Stripe. Bank transfer invoicing is available for Enterprise customers.",
  },
  {
    q: "What happens when my trial ends?",
    a: "Your account is paused. Your data is preserved for 30 days. Add payment details at any time to resume from where you left off.",
  },
];
