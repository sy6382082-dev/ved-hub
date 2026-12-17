'use client';

import React, { useState, useEffect, useId, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag,
  ShieldCheck,
  AlertTriangle,
  Lock,
  MapPin,
  Package,
  Loader2,
  ChevronRight,
  CreditCard,
  Truck,
  Plus,
  ArrowRight,
  CheckCircle,
  X,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { SITE_NAME } from '@/lib/constants';
import { trackInitiateCheckout } from '@/lib/meta-pixel';

interface ValidatedItem {
  productId: string;
  slug: string;
  sku: string | null;
  name: string;
  isBundle: boolean;
  image: string;
  price: number;
  pricePaise: number;
  requestedQuantity: number;
  validatedQuantity: number;
  availableStock: number;
  inStock: boolean;
  itemTotal: number;
  components?: Array<{
    id: string;
    name: string;
    sku: string | null;
    color: string;
    stockCount: number;
    availableStock: number;
    inStock: boolean;
  }>;
}

interface Address {
  id: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];



function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if ((window as unknown as { Razorpay: unknown }).Razorpay) return resolve(true);

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const router = useRouter();
  const idempotencySeed = useId();
  const { items, totalItems, subtotal, grandTotal, clearCart } = useCart();
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const initiateCheckoutTrackedRef = useRef(false);

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [useNewAddress, setUseNewAddress] = useState(false);

  // New address form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Maharashtra');
  const [pincode, setPincode] = useState('');

  // Payment method state ('COD' or 'RAZORPAY')
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'RAZORPAY'>('RAZORPAY');

  // Server validated cart
  const [validatedData, setValidatedData] = useState<{
    items: ValidatedItem[];
    subtotal: number;
    shipping: number;
    tax: number;
    grandTotal: number;
    errors: string[];
  } | null>(null);

  // Track Meta Pixel InitiateCheckout once when entering checkout with cart items
  useEffect(() => {
    if (initiateCheckoutTrackedRef.current || items.length === 0) return;
    initiateCheckoutTrackedRef.current = true;

    trackInitiateCheckout({
      items: items.map((i) => ({
        id: i.product.id || i.product.slug || i.product.name,
        quantity: i.quantity,
        price: i.product.price,
      })),
      numItems: totalItems,
      value: validatedData?.grandTotal ?? grandTotal ?? subtotal,
      currency: 'INR',
    });
  }, [items, totalItems, validatedData?.grandTotal, grandTotal, subtotal]);

  const [isValidating, setIsValidating] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Shiprocket PIN code serviceability check state
  const [serviceability, setServiceability] = useState<{
    checkedPincode: string;
    loading: boolean;
    serviceable: boolean | null;
    configured: boolean;
    message?: string;
    fastestCourier?: { courierName: string; etd: string; rate: number } | null;
    couriers: Array<{
      courierId: number;
      courierName: string;
      rate: number;
      etd: string;
      codSupported: boolean;
    }>;
  } | null>(null);



  // Auto-fill user name and phone from profile if available
  useEffect(() => {
    if (user) {
      if (user.firstName || user.lastName) {
        setFullName(`${user.firstName ?? ''} ${user.lastName ?? ''}`.trim());
      }
      if (user.phone) {
        setPhone(user.phone.replace(/\D/g, '').slice(-10));
      }
    }
  }, [user]);

  // Preload Razorpay checkout script
  useEffect(() => {
    loadRazorpayScript();
  }, []);

  // Check Shiprocket delivery serviceability when a valid 6-digit PIN code is active
  const activePincode =
    useNewAddress || addresses.length === 0
      ? pincode.trim()
      : addresses.find((a) => a.id === selectedAddressId)?.pincode?.trim() || '';

  useEffect(() => {
    if (!/^\d{6}$/.test(activePincode)) {
      setServiceability(null);
      return;
    }

    let cancelled = false;
    setServiceability((prev) => ({
      checkedPincode: activePincode,
      loading: true,
      serviceable: prev?.checkedPincode === activePincode ? prev.serviceable : null,
      configured: prev?.configured ?? true,
      couriers: prev?.checkedPincode === activePincode ? prev.couriers : [],
    }));

    const timer = setTimeout(async () => {
      try {
        const totalQty = items.reduce((acc, i) => acc + i.quantity, 0);
        const res = await fetch('/api/shipping/serviceability', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pincode: activePincode,
            weight: Math.max(0.5, totalQty * 0.25),
            cod: paymentMethod === 'COD',
          }),
        });
        const data = await res.json();
        if (!cancelled) {
          setServiceability({
            checkedPincode: activePincode,
            loading: false,
            serviceable: Boolean(data.serviceable),
            configured: Boolean(data.configured),
            message: data.message || data.error,
            fastestCourier: data.fastestCourier || null,
            couriers: Array.isArray(data.couriers) ? data.couriers : [],
          });
        }
      } catch {
        if (!cancelled) {
          setServiceability(null);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [activePincode, paymentMethod, items]);

  // Validate cart with server once user is authenticated
  useEffect(() => {
    if (!isAuthenticated || items.length === 0) return;

    let cancelled = false;
    async function validate() {
      setIsValidating(true);
      try {
        const payload = items.map((i) => ({
          productId: i.product.id || i.product.slug,
          quantity: i.quantity,
        }));

        const res = await fetch('/api/checkout/validate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: payload }),
        });

        const data = await res.json();
        if (!cancelled && res.ok && data.validation) {
          setValidatedData(data.validation);
        }
      } catch (e) {
        console.error('Validation error', e);
      } finally {
        if (!cancelled) setIsValidating(false);
      }
    }

    validate();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, items]);

  // Load customer addresses
  useEffect(() => {
    if (!isAuthenticated) return;

    fetch('/api/account/addresses')
      .then((r) => r.json())
      .then((data) => {
        if (data.addresses && Array.isArray(data.addresses)) {
          setAddresses(data.addresses);
          if (data.addresses.length > 0) {
            const defaultAddr = data.addresses.find((a: Address) => a.isDefault);
            if (defaultAddr) setSelectedAddressId(defaultAddr.id);
            else setSelectedAddressId(data.addresses[0].id);
            setUseNewAddress(false);
          } else {
            setUseNewAddress(true);
          }
        }
      })
      .catch(() => { });
  }, [isAuthenticated]);

  // Verify Razorpay payment on server
  const handleVerifyPayment = async (
    paymentResponse: {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
      method?: string;
    },
    orderId: string
  ) => {
    setIsPlacingOrder(true);
    setErrorMessage('');

    try {
      const res = await fetch('/api/payment/razorpay/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          razorpay_order_id: paymentResponse.razorpay_order_id,
          razorpay_payment_id: paymentResponse.razorpay_payment_id,
          razorpay_signature: paymentResponse.razorpay_signature,
          method: paymentResponse.method || 'online',
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || 'Payment signature verification failed.');
        return;
      }

      // Success! Clear cart and route to confirmation
      clearCart();
      router.push(`/order-confirmation/${orderId}`);
    } catch (err) {
      console.error('Verification error', err);
      setErrorMessage('Server error verifying payment. Please contact support.');
    }
  };

  // Handle cancelled or failed Razorpay session
  const handleCancelPayment = async (orderId: string, reason: string) => {
    setIsPlacingOrder(false);
    setErrorMessage(`Payment not completed: ${reason}. Your cart has been preserved.`);

    try {
      await fetch('/api/payment/razorpay/failed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          reason,
        }),
      });
    } catch (e) {
      console.warn('Failed to report payment cancellation', e);
    }
  };

  // Handle order submission
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (items.length === 0) {
      setErrorMessage('Your cart is empty. Add products before placing an order.');
      return;
    }

    // Validation checks
    if (useNewAddress || addresses.length === 0) {
      if (!fullName.trim() || fullName.trim().length < 2) {
        setErrorMessage('Please enter the recipient full name.');
        return;
      }
      const cleanPhone = phone.replace(/\D/g, '');
      if (cleanPhone.length !== 10) {
        setErrorMessage('Please enter a valid 10-digit mobile number.');
        return;
      }
      if (!addressLine1.trim() || addressLine1.trim().length < 4) {
        setErrorMessage('Please enter street address / house / building number.');
        return;
      }
      if (!city.trim()) {
        setErrorMessage('Please enter city.');
        return;
      }
      if (!/^\d{6}$/.test(pincode.trim())) {
        setErrorMessage('Please enter a valid 6-digit Indian PIN code.');
        return;
      }
    } else if (!selectedAddressId) {
      setErrorMessage('Please select a delivery address or enter a new one.');
      return;
    }

    setIsPlacingOrder(true);

    const addressPayload = useNewAddress
      ? {
        fullName: fullName.trim(),
        phone: phone.replace(/\D/g, ''),
        addressLine1: addressLine1.trim(),
        addressLine2: addressLine2.trim() || undefined,
        landmark: landmark.trim() || undefined,
        city: city.trim(),
        state: state.trim(),
        pincode: pincode.trim(),
      }
      : undefined;

    // ─────────────────────────────────────────────────────────────────────────
    // OPTION A: CASH ON DELIVERY
    // ─────────────────────────────────────────────────────────────────────────
    if (paymentMethod === 'COD') {
      try {
        const payload = {
          addressId: useNewAddress ? undefined : selectedAddressId,
          shippingAddress: addressPayload,
          paymentMethod: 'COD',
          items: items.map((i) => ({
            productId: i.product.id || i.product.slug,
            quantity: i.quantity,
          })),
          idempotencyKey: `bro-order-${idempotencySeed}-${Date.now()}`,
        };

        const res = await fetch('/api/checkout/place-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await res.json();

        if (!res.ok) {
          setErrorMessage(data.error || 'Failed to place order. Please review your details.');
          setIsPlacingOrder(false);
          return;
        }

        clearCart();
        router.push(`/order-confirmation/${data.order.id}`);
      } catch (err) {
        console.error('Order placement failed', err);
        setErrorMessage('Network error occurred while submitting order. Please try again.');
        setIsPlacingOrder(false);
      }
      return;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // OPTION B: SECURE RAZORPAY PAYMENT GATEWAY
    // ─────────────────────────────────────────────────────────────────────────
    try {
      const res = await fetch('/api/payment/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          addressId: useNewAddress ? undefined : selectedAddressId,
          shippingAddress: addressPayload,
          items: items.map((i) => ({
            productId: i.product.id || i.product.slug,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || 'Failed to initialize payment gateway.');
        setIsPlacingOrder(false);
        return;
      }

      const scriptLoaded = await loadRazorpayScript();
      const hasRealRazorpay = scriptLoaded && (window as unknown as { Razorpay: unknown }).Razorpay;
      const isRealKey = data.keyId && data.keyId.startsWith('rzp_') && !data.keyId.includes('placeholder');

      if (hasRealRazorpay && isRealKey) {
        // Open Official Razorpay Checkout Modal
        interface RazorpayOptions {
          key: string;
          amount: number;
          currency: string;
          name: string;
          description: string;
          image: string;
          order_id: string;
          prefill: {
            name: string;
            email: string;
            contact: string;
          };
          theme: {
            color: string;
          };
          handler: (response: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
          }) => Promise<void>;
          modal: {
            ondismiss: () => Promise<void>;
          };
        }

        const options: RazorpayOptions = {
          key: data.keyId,
          amount: data.amount,
          currency: 'INR',
          name: SITE_NAME,
          description: `Order #${data.orderNumber}`,
          image: '/images/brother-ink-products.jpg',
          order_id: data.razorpayOrderId,
          prefill: {
            name: data.customer.name,
            email: data.customer.email,
            contact: data.customer.contact,
          },
          theme: {
            color: '#171717',
          },
          handler: async (response) => {
            await handleVerifyPayment(response, data.orderId);
          },
          modal: {
            ondismiss: async () => {
              await handleCancelPayment(data.orderId, 'User closed payment window');
            },
          },
        };

        const RazorpayConstructor = (window as unknown as { Razorpay: new (opts: RazorpayOptions) => { on: (event: string, cb: (res: { error?: { description?: string } }) => void) => void; open: () => void } }).Razorpay;
        const rzp = new RazorpayConstructor(options);

        rzp.on('payment.failed', async (failedRes) => {
          await handleCancelPayment(
            data.orderId,
            failedRes.error?.description || 'Payment was declined by bank or UPI'
          );
        });

        rzp.open();
        setIsPlacingOrder(false);
      } else {
        setErrorMessage('Failed to connect with Razorpay secure payment service. Please try again.');
        setIsPlacingOrder(false);
      }
    } catch (err) {
      console.error('Razorpay session initialization failed', err);
      setErrorMessage('Failed to connect with Razorpay payment service. Please try again.');
      setIsPlacingOrder(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-6 h-6 text-[#171717] animate-spin" />
          <p className="text-xs text-[#737373]">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // Guest State Gate
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-white py-10">
        <div className="max-w-2xl mx-auto px-4 space-y-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#737373]">
            <Link href="/" className="hover:text-[#171717] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/cart" className="hover:text-[#171717] transition-colors">
              Cart
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-medium text-[#171717]">
              Checkout Authentication
            </span>
          </nav>

          <div className="bg-white rounded-lg p-8 sm:p-10 border border-[#e5e5e5] text-center space-y-6">
            <div className="w-12 h-12 rounded-md bg-[#f5f5f5] text-[#171717] border border-[#e5e5e5] mx-auto flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>

            <div className="max-w-md mx-auto space-y-2">
              <h1 className="text-xl sm:text-2xl font-bold text-[#171717] tracking-tight">
                Sign in to complete your checkout
              </h1>
              <p className="text-xs sm:text-sm text-[#737373] leading-relaxed">
                Your cart is saved in your browser. Sign in or create an account to select your delivery address and proceed to payment.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 max-w-sm mx-auto pt-2">
              <Link
                href="/auth/login?redirect=/checkout"
                className="flex-1 py-2.5 px-4 rounded-md bg-[#171717] hover:bg-black text-white font-medium text-xs text-center transition-colors"
              >
                Sign In to Account
              </Link>
              <Link
                href="/auth/register?redirect=/checkout"
                className="flex-1 py-2.5 px-4 rounded-md border border-[#e5e5e5] bg-white hover:bg-[#f5f5f5] text-[#171717] font-medium text-xs text-center transition-colors"
              >
                Create Account
              </Link>
            </div>

            <div className="pt-6 border-t border-[#e5e5e5] text-left">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#737373] flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5 text-[#171717]" />
                  Saved Cart ({totalItems} items)
                </span>
                <span className="text-xs text-[#171717] font-medium">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <div className="divide-y divide-[#e5e5e5] bg-[#fafafa] rounded-md border border-[#e5e5e5] p-3 max-h-48 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.product.id} className="py-2 flex items-center justify-between text-xs">
                    <span className="font-medium text-[#171717] truncate max-w-xs">
                      {item.product.name} (×{item.quantity})
                    </span>
                    <span className="font-semibold text-[#171717]">
                      {formatPrice(item.product.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#737373]">
          <Link href="/" className="hover:text-[#171717] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/cart" className="hover:text-[#171717] transition-colors">
            Cart
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-medium text-[#171717]">Checkout &amp; Payment</span>
        </nav>

        {/* Global Error Banner */}
        {errorMessage && (
          <div className="p-3.5 rounded-md bg-[#fafafa] border border-red-300 flex items-start gap-2.5 text-xs text-red-600">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Notice:</span>
              <p className="mt-0.5">{errorMessage}</p>
            </div>
          </div>
        )}

        <form onSubmit={handlePlaceOrder}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Details & Items (8 Cols) */}
            <div className="lg:col-span-8 space-y-6">
              {/* Section 1: Customer & Delivery Address */}
              <div className="bg-white rounded-lg p-5 sm:p-6 border border-[#e5e5e5] space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#e5e5e5]">
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-[#171717] flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#171717]" />
                    1. Delivery Address
                  </h2>
                  <div className="text-xs text-[#737373]">
                    Account: <strong className="text-[#171717]">{user?.email}</strong>
                  </div>
                </div>

                {/* Saved addresses selection if available */}
                {addresses.length > 0 && !useNewAddress && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#171717]">
                        Choose Saved Delivery Address:
                      </span>
                      <button
                        type="button"
                        onClick={() => setUseNewAddress(true)}
                        className="text-xs text-[#737373] hover:text-[#171717] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add New Address
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {addresses.map((addr) => (
                        <label
                          key={addr.id}
                          onClick={() => setSelectedAddressId(addr.id)}
                          className={`p-3.5 rounded-md border cursor-pointer transition-colors flex flex-col justify-between text-xs ${selectedAddressId === addr.id
                              ? 'border-[#171717] bg-[#fafafa]'
                              : 'border-[#e5e5e5] hover:bg-[#fafafa]'
                            }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center justify-between font-semibold text-[#171717]">
                              <span>{addr.fullName}</span>
                              {addr.isDefault && (
                                <span className="text-[10px] bg-[#f5f5f5] border border-[#e5e5e5] px-1.5 py-0.5 rounded text-[#737373]">
                                  Default
                                </span>
                              )}
                            </div>
                            <p className="text-[#737373] text-[11px] leading-relaxed">
                              {addr.addressLine1}
                              {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                              <br />
                              {addr.city}, {addr.state} - {addr.pincode}
                            </p>
                          </div>
                          <div className="pt-2 text-[10px] text-[#737373]">
                            Mobile: {addr.phone}
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* New address form */}
                {(useNewAddress || addresses.length === 0) && (
                  <div className="space-y-3 pt-1">
                    {addresses.length > 0 && (
                      <div className="flex justify-between items-center pb-2">
                        <span className="text-xs font-medium text-[#171717]">
                          Enter New Delivery Address:
                        </span>
                        <button
                          type="button"
                          onClick={() => setUseNewAddress(false)}
                          className="text-xs text-[#737373] hover:text-[#171717] hover:underline cursor-pointer"
                        >
                          ← Select from saved addresses
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#171717] mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="e.g. Ramesh Kumar"
                          className="w-full text-xs px-3 py-2 rounded-md border border-[#e5e5e5] bg-white text-[#171717] outline-none focus:border-[#171717] transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#171717] mb-1">
                          10-Digit Mobile Number *
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-2 text-xs text-[#737373]">
                            +91
                          </span>
                          <input
                            type="tel"
                            required
                            maxLength={10}
                            value={phone}
                            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                            placeholder="9820012345"
                            className="w-full text-xs pl-10 pr-3 py-2 rounded-md border border-[#e5e5e5] bg-white text-[#171717] outline-none focus:border-[#171717] transition-colors"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#171717] mb-1">
                        Street Address / Flat / Building *
                      </label>
                      <input
                        type="text"
                        required
                        value={addressLine1}
                        onChange={(e) => setAddressLine1(e.target.value)}
                        placeholder="House/Office No., Street, Area"
                        className="w-full text-xs px-3 py-2 rounded-md border border-[#e5e5e5] bg-white text-[#171717] outline-none focus:border-[#171717] transition-colors"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#171717] mb-1">
                          Address Line 2 (Optional)
                        </label>
                        <input
                          type="text"
                          value={addressLine2}
                          onChange={(e) => setAddressLine2(e.target.value)}
                          placeholder="Apartment, suite, unit"
                          className="w-full text-xs px-3 py-2 rounded-md border border-[#e5e5e5] bg-white text-[#171717] outline-none focus:border-[#171717] transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#171717] mb-1">
                          Landmark (Optional)
                        </label>
                        <input
                          type="text"
                          value={landmark}
                          onChange={(e) => setLandmark(e.target.value)}
                          placeholder="e.g. Near Metro Station"
                          className="w-full text-xs px-3 py-2 rounded-md border border-[#e5e5e5] bg-white text-[#171717] outline-none focus:border-[#171717] transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#171717] mb-1">
                          City *
                        </label>
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="City"
                          className="w-full text-xs px-3 py-2 rounded-md border border-[#e5e5e5] bg-white text-[#171717] outline-none focus:border-[#171717] transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#171717] mb-1">
                          State *
                        </label>
                        <select
                          value={state}
                          onChange={(e) => setState(e.target.value)}
                          className="w-full text-xs px-3 py-2 rounded-md border border-[#e5e5e5] bg-white text-[#171717] outline-none focus:border-[#171717] transition-colors"
                        >
                          {INDIAN_STATES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#171717] mb-1">
                          PIN Code *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={6}
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                          placeholder="Pincode"
                          className="w-full text-xs px-3 py-2 rounded-md border border-[#e5e5e5] bg-white text-[#171717] outline-none focus:border-[#171717] transition-colors"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Live Delivery Serviceability Status */}
                {serviceability && (
                  <div
                    className={`p-3 rounded-md border text-[11px] flex items-start gap-2 ${
                      serviceability.loading
                        ? 'bg-[#fafafa] border-[#e5e5e5] text-[#737373]'
                        : serviceability.serviceable
                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                          : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    {serviceability.loading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 mt-0.5" />
                        <span>Checking courier serviceability for PIN {serviceability.checkedPincode}…</span>
                      </>
                    ) : serviceability.serviceable ? (
                      <>
                        <Truck className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-700" />
                        <div className="space-y-0.5">
                          <div className="font-semibold">
                            Delivery available to PIN {serviceability.checkedPincode}
                            {serviceability.fastestCourier?.etd && (
                              <span> • Estimated delivery: {serviceability.fastestCourier.etd}</span>
                            )}
                          </div>
                          {serviceability.couriers.length > 0 ? (
                            <div className="text-[10px] text-emerald-800">
                              Available couriers:{' '}
                              {serviceability.couriers
                                .slice(0, 3)
                                .map((c) => `${c.courierName} (${c.etd})`)
                                .join(', ')}
                            </div>
                          ) : (
                            serviceability.message && (
                              <div className="text-[10px] text-emerald-800">{serviceability.message}</div>
                            )
                          )}
                        </div>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-700" />
                        <div>
                          <span className="font-semibold">
                            Courier serviceability notice for PIN {serviceability.checkedPincode}:
                          </span>{' '}
                          {serviceability.message || 'No couriers returned for this PIN code.'}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Section 2: Payment Method */}
              <div className="bg-white rounded-lg p-5 sm:p-6 border border-[#e5e5e5] space-y-4">
                <div className="pb-3 border-b border-[#e5e5e5]">
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-[#171717] flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-[#171717]" />
                    2. Payment Method
                  </h2>
                  <p className="text-[11px] text-[#737373] mt-0.5">
                    UPI, Cards, Net Banking &amp; COD are fully supported.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Option 1: Razorpay Online Payment */}
                  <label
                    onClick={() => setPaymentMethod('RAZORPAY')}
                    className={`p-3.5 rounded-md border cursor-pointer transition-colors flex flex-col justify-between ${paymentMethod === 'RAZORPAY'
                        ? 'border-[#171717] bg-[#fafafa]'
                        : 'border-[#e5e5e5] hover:bg-[#fafafa]'
                      }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs text-[#171717] flex items-center gap-1.5">
                          <CreditCard className="w-3.5 h-3.5 text-[#171717]" />
                          Online Payment (Razorpay)
                        </span>
                      </div>
                      <p className="text-[11px] text-[#737373] leading-relaxed">
                        Instant payment via UPI (Google Pay, PhonePe, Paytm), Cards, and Net Banking.
                      </p>
                    </div>
                    <div className="pt-2 text-[10px] text-[#171717] font-medium flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> 256-Bit SSL Encrypted
                    </div>
                  </label>

                  {/* Option 2: Cash on Delivery */}
                  <label
                    onClick={() => setPaymentMethod('COD')}
                    className={`p-3.5 rounded-md border cursor-pointer transition-colors flex flex-col justify-between ${paymentMethod === 'COD'
                        ? 'border-[#171717] bg-[#fafafa]'
                        : 'border-[#e5e5e5] hover:bg-[#fafafa]'
                      }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs text-[#171717] flex items-center gap-1.5">
                          <Truck className="w-3.5 h-3.5 text-[#171717]" />
                          Cash on Delivery
                        </span>
                      </div>
                      <p className="text-[11px] text-[#737373] leading-relaxed">
                        Pay with cash or UPI QR at your doorstep upon delivery.
                      </p>
                    </div>
                    <div className="pt-2 text-[10px] text-[#171717] font-medium">
                      ✓ No advance payment needed
                    </div>
                  </label>
                </div>
              </div>

              {/* Section 3: Validated Items Review */}
              <div className="bg-white rounded-lg p-5 sm:p-6 border border-[#e5e5e5] space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#e5e5e5]">
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-[#171717] flex items-center gap-2">
                    <Package className="w-4 h-4 text-[#171717]" />
                    3. Order Review ({items.length} {items.length === 1 ? 'item' : 'items'})
                  </h2>
                  {isValidating && (
                    <span className="text-xs text-[#737373] font-medium flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#171717]" /> Verifying stock…
                    </span>
                  )}
                </div>

                {validatedData?.errors && validatedData.errors.length > 0 && (
                  <div className="p-3 rounded-md bg-[#fafafa] border border-[#e5e5e5] space-y-1 text-xs text-[#171717]">
                    <div className="font-semibold flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" /> Stock Alerts:
                    </div>
                    {validatedData.errors.map((err, idx) => (
                      <div key={idx}>• {err}</div>
                    ))}
                  </div>
                )}

                <div className="divide-y divide-[#e5e5e5]">
                  {(validatedData?.items ?? []).map((item) => (
                    <div key={item.productId} className="py-3 flex gap-3 sm:gap-4 items-center">
                      <div className="w-12 h-12 rounded bg-[#f5f5f5] overflow-hidden shrink-0 border border-[#e5e5e5]">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-xs text-[#171717] truncate">
                          {item.name}
                        </div>
                        <div className="text-[11px] text-[#737373] mt-0.5 flex items-center gap-2">
                          {item.sku && <span>SKU: {item.sku}</span>}
                          <span>
                            Qty: <strong>{item.validatedQuantity}</strong>
                          </span>
                          <span className="text-[10px] text-[#171717]">
                            {item.inStock ? 'In Stock' : 'Out of Stock'}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="font-semibold text-xs text-[#171717]">
                          {formatPrice(item.itemTotal)}
                        </div>
                        <div className="text-[10px] text-[#737373]">
                          {formatPrice(item.price)} each
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Order Summary & Placement (4 Cols) */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-[#fafafa] rounded-lg p-5 sm:p-6 border border-[#e5e5e5] space-y-5 lg:sticky lg:top-24">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#171717] pb-3 border-b border-[#e5e5e5]">
                  Payment Summary
                </h3>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-[#737373]">
                    <span>Subtotal</span>
                    <span className="font-medium text-[#171717]">
                      {formatPrice(validatedData?.subtotal ?? 0)}
                    </span>
                  </div>

                  <div className="flex justify-between text-[#737373]">
                    <span>Shipping</span>
                    <span className="font-medium text-[#171717]">
                      {validatedData?.shipping === 0 ? (
                        <span className="font-semibold text-[#171717]">FREE</span>
                      ) : (
                        formatPrice(validatedData?.shipping ?? 49)
                      )}
                    </span>
                  </div>

                  <div className="flex justify-between text-[#737373]">
                    <span>GST (18% Included)</span>
                    <span className="font-medium text-[#171717]">
                      {formatPrice(validatedData?.tax ?? 0)}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-[#e5e5e5] flex justify-between items-baseline">
                    <span className="font-semibold text-xs text-[#171717]">
                      Total Payable
                    </span>
                    <span className="font-bold text-lg text-[#171717]">
                      {formatPrice(validatedData?.grandTotal ?? 0)}
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-md bg-white border border-[#e5e5e5] text-[11px] text-[#737373] space-y-1.5">
                  <div className="font-medium text-[#171717] flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#171717]" /> VED-HUB Order Guarantee
                    </span>
                    <span className="text-[10px] text-[#171717] bg-[#f5f5f5] px-1.5 py-0.5 rounded border border-[#e5e5e5]">
                      COD Available
                    </span>
                  </div>
                  <p>
                    Authentic items with pan-India express dispatch, Cash on Delivery support, and secure online payments via Razorpay.
                  </p>
                </div>

                {/* Final Button */}
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={isPlacingOrder || isValidating || !items.length}
                  className="w-full font-medium text-xs h-10 flex items-center justify-center gap-2"
                >
                  {isPlacingOrder ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing…</span>
                    </>
                  ) : paymentMethod === 'RAZORPAY' ? (
                    <>
                      <span>Pay Now via Razorpay</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <span>Place Order (Cash on Delivery)</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>

                <div className="pt-1 text-center">
                  <Link
                    href="/cart"
                    className="text-xs text-[#737373] hover:text-[#171717] hover:underline"
                  >
                    ← Edit cart items
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
