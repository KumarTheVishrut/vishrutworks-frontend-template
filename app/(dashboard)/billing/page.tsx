'use client';

import { useCredits } from '@/hooks/useCredits';
import { useBilling } from '@/hooks/useBilling';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { BillingSkeleton } from '@/components/shared/Skeleton';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, CreditCard, Sparkles, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

const plans = [
  {
    id: 'starter',
    name: 'Starter',
    price: '₹499',
    credits: '500',
    description: 'Perfect for small teams',
    icon: Sparkles,
    features: ['500 AI Messages', 'Standard Support', 'Basic Analytics'],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '₹1,999',
    credits: '2,500',
    description: 'For growing businesses',
    icon: Zap,
    popular: true,
    features: ['2,500 AI Messages', 'Priority Support', 'Advanced Analytics', 'Multi-user Access'],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: '₹4,999',
    credits: '10,000',
    description: 'Custom solutions for scale',
    icon: CreditCard,
    features: ['10,000 AI Messages', 'Dedicated Support', 'Custom Integrations', 'White-labeling'],
  },
];

function BillingDashboard() {
  const { data: credits, isLoading } = useCredits();
  const { initiatePayment } = useBilling();

  if (isLoading) return <BillingSkeleton />;

  return (
    <div className="space-y-10">
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="flex items-center justify-between p-6">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold">Your Balance</h2>
            <p className="text-muted-foreground">Current credits remaining in your account</p>
          </div>
          <div className="text-4xl font-bold text-primary">
            {credits?.balance ?? 0} <span className="text-lg font-normal text-muted-foreground">/ {credits?.plan ?? 'Starter'}</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <Card key={plan.id} className={cn(
            "relative flex flex-col",
            plan.popular && "border-primary shadow-lg ring-1 ring-primary/20"
          )}>
            {plan.popular && (
              <div className="absolute top-0 right-0 -translate-y-1/2 px-3 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-full transform translate-x-1/4">
                MOST POPULAR
              </div>
            )}
            <CardHeader>
              <div className="flex items-center gap-2 text-primary">
                <plan.icon className="h-5 w-5" />
                <span className="font-bold uppercase tracking-wider text-xs">{plan.name}</span>
              </div>
              <CardTitle className="text-3xl font-bold mt-2">{plan.price}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
              <div className="flex items-center gap-2 py-4 border-y text-lg font-semibold">
                <Sparkles className="h-5 w-5 text-yellow-500" />
                {plan.credits} Credits
              </div>
              <ul className="space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full" 
                variant={plan.popular ? "default" : "outline"}
                onClick={() => initiatePayment(plan.id)}
              >
                Upgrade to {plan.name}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function BillingPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Billing & Credits</h1>
      <ErrorBoundary fallback={<div className="p-8 border-2 border-dashed rounded-lg text-center">Billing interface failed to load.</div>}>
        <BillingDashboard />
      </ErrorBoundary>
    </div>
  );
}
