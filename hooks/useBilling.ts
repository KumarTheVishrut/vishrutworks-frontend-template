// hooks/useBilling.ts
import { useRazorpay, RazorpayOrderOptions } from 'react-razorpay';
import { apiClient } from '@/services/api-client';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export const useBilling = () => {
  const { Razorpay } = useRazorpay();
  const queryClient = useQueryClient();

  const initiatePayment = async (planId: string) => {
    try {
      const { data: order } = await apiClient.post('/billing/create-order', { planId });

      const options: RazorpayOrderOptions = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
        amount: order.amount,
        currency: order.currency,
        name: 'B2B AI SaaS',
        description: `Upgrade to ${planId} Plan`,
        order_id: order.order_id,
        handler: async (response: RazorpaySuccessResponse) => {
          try {
            // Step 1: VERIFY FIRST
            await apiClient.post('/billing/verify', {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            });
            
            // Step 2: Only then update UI
            await queryClient.invalidateQueries({ queryKey: ['credits'] });
            toast.success('Payment successful! Credits added.');
          } catch (error) {
            console.error('Verification failed:', error);
            toast.error('Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: '', // Clerk will prefill if integrated
          email: '',
          contact: '',
        },
        theme: {
          color: '#3b82f6',
        },
      };

      const rzp = new Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error('Order creation failed:', error);
      toast.error('Could not initiate payment. Try again.');
    }
  };

  return { initiatePayment };
};
