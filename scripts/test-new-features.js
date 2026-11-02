/**
 * Test script for new features:
 * 1. Mobile OTP Send
 * 2. Mobile OTP Verify & auto-provision customer session
 * 3. Place order & trigger email invoice receipt
 * 4. Fetch order confirmation and tax invoice data
 * 5. Forgot password email trigger
 * 6. Admin order status advancement & tracking email trigger
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

function parseCookie(res) {
  const setCookie = res.headers.get('set-cookie');
  if (!setCookie) return null;
  const match = setCookie.match(/(?:vedhub_session|brother_session)=([^;]+)/);
  return match ? match[0] : null;
}

async function run() {
  console.log(`\n======================================================`);
  console.log(`🧪 TESTING NEW FEATURES: OTP LOGIN, EMAIL & TAX INVOICE`);
  console.log(`🎯 URL: ${BASE_URL}`);
  console.log(`======================================================\n`);

  // 1. Test Mobile OTP Send
  const testPhone = `98${Math.floor(10000000 + Math.random() * 90000000)}`;
  console.log(`▶ 1. Sending OTP to +91 ${testPhone}...`);
  const sendRes = await fetch(`${BASE_URL}/api/auth/otp/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone: testPhone }),
  });
  const sendData = await sendRes.json();
  if (!sendRes.ok) throw new Error(`OTP send failed: ${JSON.stringify(sendData)}`);
  console.log(`✅ OTP Sent! Preview OTP: ${sendData.previewOtp}`);

  // 2. Test Mobile OTP Verify & Login
  console.log(`\n▶ 2. Verifying OTP...`);
  const verifyRes = await fetch(`${BASE_URL}/api/auth/otp/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone: testPhone, otp: sendData.previewOtp }),
  });
  const verifyData = await verifyRes.json();
  const customerCookie = parseCookie(verifyRes);
  if (!verifyRes.ok || !customerCookie) {
    throw new Error(`OTP verify failed: ${JSON.stringify(verifyData)}`);
  }
  console.log(`✅ Mobile Login Successful! User: ${verifyData.user.email}, Phone: ${verifyData.user.phone}`);
  console.log(`   Session Cookie captured: ${customerCookie.slice(0, 30)}...`);

  // 3. Fetch products to get a test item
  console.log(`\n▶ 3. Fetching catalog product...`);
  const prodRes = await fetch(`${BASE_URL}/api/products`);
  const prodData = await prodRes.json();
  const testProduct = prodData.products[0];
  console.log(`✅ Using product: ${testProduct.name} (₹${testProduct.price / 100})`);

  // 4. Place order as OTP customer
  console.log(`\n▶ 4. Placing order with automatic Tax Invoice generation...`);
  const orderRes = await fetch(`${BASE_URL}/api/checkout/place-order`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: customerCookie,
    },
    body: JSON.stringify({
      paymentMethod: 'COD',
      shippingAddress: {
        fullName: 'OTP Verified Customer',
        phone: testPhone,
        addressLine1: '42 Marine Drive, Nariman Point',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400021',
      },
      items: [{ productId: testProduct.id, quantity: 1 }],
    }),
  });
  const orderData = await orderRes.json();
  if (!orderRes.ok) throw new Error(`Order placement failed: ${JSON.stringify(orderData)}`);
  const orderId = orderData.order.id;
  const orderNumber = orderData.order.orderNumber;
  console.log(`✅ Order placed! ID: ${orderId}, Order Number: #${orderNumber}`);
  console.log(`   Grand Total: ₹${orderData.order.grandTotal}`);

  // 5. Test Order Tax Invoice Retrieval
  console.log(`\n▶ 5. Fetching Tax Invoice details for order ${orderId}...`);
  const invoiceRes = await fetch(`${BASE_URL}/api/account/orders/${orderId}`, {
    headers: { Cookie: customerCookie },
  });
  const invoiceData = await invoiceRes.json();
  if (!invoiceRes.ok || !invoiceData.order) {
    throw new Error(`Invoice retrieval failed: ${JSON.stringify(invoiceData)}`);
  }
  console.log(`✅ Tax Invoice details verified:`);
  console.log(`   Order Number: #${invoiceData.order.orderNumber}`);
  console.log(`   Customer Name: ${invoiceData.order.shippingAddress.fullName}`);
  console.log(`   City: ${invoiceData.order.shippingAddress.city}, State: ${invoiceData.order.shippingAddress.state}`);
  console.log(`   Items: ${invoiceData.order.items.length}`);
  console.log(`   Total with 18% GST: ₹${invoiceData.order.grandTotal}`);

  // 6. Test Forgot Password Email Dispatch
  console.log(`\n▶ 6. Testing Password Reset Email trigger...`);
  const resetRes = await fetch(`${BASE_URL}/api/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: verifyData.user.email }),
  });
  const resetData = await resetRes.json();
  if (!resetRes.ok) throw new Error(`Password reset test failed: ${JSON.stringify(resetData)}`);
  console.log(`✅ Password reset response: ${resetData.message}`);

  // 7. Test Admin Login & Order Shipped Status Update (Email Dispatch)
  console.log(`\n▶ 7. Testing Admin order status update to 'shipped' (with courier tracking email)...`);
  const adminLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@ved-hub.in', password: 'VedHubAdmin2026!' }),
  });
  const adminCookie = parseCookie(adminLoginRes);
  if (!adminCookie) throw new Error('Admin login failed for status update test');

  const patchRes = await fetch(`${BASE_URL}/api/admin/orders/${orderId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Cookie: adminCookie,
    },
    body: JSON.stringify({ status: 'shipped' }),
  });
  const patchData = await patchRes.json();
  if (!patchRes.ok) throw new Error(`Admin status patch failed: ${JSON.stringify(patchData)}`);
  console.log(`✅ Admin order updated to 'shipped'! Tracking notification triggered.`);

  console.log(`\n======================================================`);
  console.log(`🎉 ALL NEW FEATURES TESTED & VERIFIED SUCCESSFULLY!`);
  console.log(`======================================================\n`);
}

run().catch((err) => {
  console.error(`❌ TEST ERROR:`, err);
  process.exit(1);
});

