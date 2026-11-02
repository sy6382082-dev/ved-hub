// scripts/qa-deep-test.js
// Comprehensive Quality Assurance & Bug Detection Suite for VED-HUB

const BASE_URL = process.env.TEST_URL || 'http://localhost:3000';

async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  const res = await fetch(url, { ...options, headers });
  let data = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  } else {
    data = await res.text();
  }
  return { status: res.status, headers: res.headers, data };
}

function extractCookie(headers) {
  const setCookie = headers.get('set-cookie');
  if (!setCookie) return null;
  const match = setCookie.match(/vedhub_session=[^;]+/);
  return match ? match[0] : null;
}

const bugsAndIssues = [];

function recordBug(id, category, title, details, severity = 'LOW') {
  bugsAndIssues.push({ id, category, title, details, severity });
}

async function runQATests() {
  console.log('======================================================');
  console.log('🔬 DEEP QA & FEATURE AUDIT SUITE FOR VED-HUB');
  console.log(`🎯 Target: ${BASE_URL}`);
  console.log('======================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message, failureDetails = '') {
    if (condition) {
      console.log(`  ✅ ${message}`);
      passed++;
    } else {
      console.log(`  ❌ ${message}`);
      if (failureDetails) console.log(`     Details: ${failureDetails}`);
      failed++;
    }
  }

  // --------------------------------------------------------------------------
  // SUITE 1: SIGN UP / REGISTRATION
  // --------------------------------------------------------------------------
  console.log('▶ [SUITE 1] Testing Sign Up (Registration)...');

  const timestamp = Date.now();
  const testEmail = `test_user_${timestamp}@ved-hub.in`;
  const testPassword = 'Password123!';
  const testPhone = `98${String(timestamp).slice(-8)}`;

  // Test 1.1: Valid Registration
  const regRes = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      email: testEmail,
      password: testPassword,
      firstName: 'Rahul',
      lastName: 'Sharma',
      phone: testPhone,
    }),
  });

  assert(regRes.status === 200, 'Valid user registration returns HTTP 200', `Status: ${regRes.status}`);
  assert(regRes.data?.success === true, 'Registration response indicates success');
  const userSessionCookie = extractCookie(regRes.headers);
  assert(!!userSessionCookie, 'Registration sets session cookie automatically');

  // Test 1.2: Duplicate Email Registration
  const dupRes = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      email: testEmail,
      password: testPassword,
      firstName: 'Rahul',
    }),
  });
  assert(dupRes.status === 409, 'Duplicate email registration returns HTTP 409 Conflict', `Status: ${dupRes.status}`);

  // Test 1.3: Invalid Email Syntax
  const invalidEmailRes = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      email: 'invalid-email-format',
      password: testPassword,
      firstName: 'Test',
    }),
  });
  assert(invalidEmailRes.status === 400, 'Invalid email format rejected with HTTP 400', `Status: ${invalidEmailRes.status}`);

  // Test 1.4: Weak Password (<8 characters)
  const weakPassRes = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      email: `weak_${timestamp}@ved-hub.in`,
      password: 'weak',
      firstName: 'Test',
    }),
  });
  assert(weakPassRes.status === 400, 'Weak password rejected with HTTP 400', `Status: ${weakPassRes.status}`);

  // Test 1.5: Verify /api/auth/me with registered session
  if (userSessionCookie) {
    const meRes = await request('/api/auth/me', {
      headers: { Cookie: userSessionCookie },
    });
    assert(meRes.status === 200 && meRes.data?.user?.email === testEmail, 'Session cookie authenticates to /api/auth/me');
    assert(meRes.data?.user?.role === 'CUSTOMER', 'New registered user has CUSTOMER role');
  }

  // --------------------------------------------------------------------------
  // SUITE 2: SIGN IN / LOGIN (EMAIL & OTP)
  // --------------------------------------------------------------------------
  console.log('\n▶ [SUITE 2] Testing Sign In (Login)...');

  // Test 2.1: Valid Email Login
  const loginRes = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: testEmail,
      password: testPassword,
    }),
  });
  assert(loginRes.status === 200, 'Valid credentials login returns HTTP 200', `Status: ${loginRes.status}`);
  assert(loginRes.data?.user?.email === testEmail, 'Login response contains user email');
  const loginCookie = extractCookie(loginRes.headers);
  assert(!!loginCookie, 'Login sets fresh session cookie');

  // Test 2.2: Wrong Password Login
  const wrongPassRes = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: testEmail,
      password: 'WrongPassword123!',
    }),
  });
  assert(wrongPassRes.status === 401, 'Wrong password returns HTTP 401 Unauthorized', `Status: ${wrongPassRes.status}`);

  // Test 2.3: Non-existent User Login
  const noUserRes = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: `nonexistent_${timestamp}@ved-hub.in`,
      password: 'Password123!',
    }),
  });
  assert(noUserRes.status === 401, 'Non-existent user returns HTTP 401 Unauthorized', `Status: ${noUserRes.status}`);

  // Test 2.4: Mobile OTP Login Flow
  console.log('   Testing Mobile OTP Login Flow...');
  const mobileNumber = `98${String(Date.now()).slice(-8)}`;
  const sendOtpRes = await request('/api/auth/otp/send', {
    method: 'POST',
    body: JSON.stringify({ phone: mobileNumber }),
  });
  assert(sendOtpRes.status === 200, 'Send OTP returns HTTP 200', `Status: ${sendOtpRes.status}`);
  const previewOtp = sendOtpRes.data?.previewOtp;
  assert(!!previewOtp, 'OTP generator provides code for verification', `Code: ${previewOtp}`);

  // Test 2.5: Verify with Wrong OTP
  const wrongOtpRes = await request('/api/auth/otp/verify', {
    method: 'POST',
    body: JSON.stringify({ phone: mobileNumber, otp: '000000' }),
  });
  assert(wrongOtpRes.status === 400, 'Incorrect OTP code rejected with HTTP 400', `Status: ${wrongOtpRes.status}`);

  // Test 2.6: Verify with Correct OTP
  const verifyOtpRes = await request('/api/auth/otp/verify', {
    method: 'POST',
    body: JSON.stringify({ phone: mobileNumber, otp: previewOtp }),
  });
  assert(verifyOtpRes.status === 200, 'Correct OTP verifies successfully with HTTP 200', `Status: ${verifyOtpRes.status}`);
  const otpCookie = extractCookie(verifyOtpRes.headers);
  assert(!!otpCookie, 'OTP verification returns valid session cookie');

  // Test 2.7: Logout
  const logoutRes = await request('/api/auth/logout', {
    method: 'POST',
    headers: { Cookie: loginCookie },
  });
  assert(logoutRes.status === 200, 'Logout returns HTTP 200');

  // Test 2.8: Unauthenticated /api/auth/me
  const unauthMeRes = await request('/api/auth/me');
  assert(unauthMeRes.data?.user === null, 'Unauthenticated /api/auth/me returns user: null');

  // --------------------------------------------------------------------------
  // SUITE 3: FORGOT PASSWORD & NOTIFICATIONS
  // --------------------------------------------------------------------------
  console.log('\n▶ [SUITE 3] Testing Forgot Password...');

  const forgotRes = await request('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email: testEmail }),
  });
  assert(forgotRes.status === 200, 'Forgot password returns HTTP 200', `Status: ${forgotRes.status}`);
  assert(typeof forgotRes.data?.message === 'string', 'Forgot password returns informative message');

  const invalidForgotRes = await request('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email: 'bad-email' }),
  });
  assert(invalidForgotRes.status === 400, 'Forgot password rejects invalid email with HTTP 400', `Status: ${invalidForgotRes.status}`);

  // --------------------------------------------------------------------------
  // SUITE 4: CATALOGUE, SEARCH & FLIPKART FILTERS
  // --------------------------------------------------------------------------
  console.log('\n▶ [SUITE 4] Testing Catalogue, Search & Flipkart Filters...');

  // Test 4.1: Standard Catalogue
  const catAllRes = await request('/api/products');
  assert(catAllRes.status === 200, 'GET /api/products returns HTTP 200');
  const allProducts = catAllRes.data?.products || [];
  assert(allProducts.length > 0, `Store catalogue has active products (Found: ${allProducts.length})`);

  // Test 4.2: Search by query "brother"
  const searchRes = await request('/api/products?q=brother');
  assert(searchRes.status === 200, 'Search query q=brother returns HTTP 200');
  const searchResults = searchRes.data?.products || [];
  assert(
    searchResults.length > 0 && searchResults.some((p) => p.name.toLowerCase().includes('brother')),
    'Search for "brother" finds genuine Brother ink products'
  );

  // Test 4.3: Filter by category "printer-ink"
  const filterCatRes = await request('/api/products?category=printer-ink');
  assert(filterCatRes.status === 200, 'Filter category=printer-ink returns HTTP 200');
  const catResults = filterCatRes.data?.products || [];
  assert(
    catResults.length > 0 && catResults.every((p) => p.category === 'printer-ink'),
    'Category filter returns only products matching the requested category'
  );

  // Test 4.4: Filter by price range (maxPrice=500)
  const priceFilterRes = await request('/api/products?maxPrice=500');
  assert(priceFilterRes.status === 200, 'Filter maxPrice=500 returns HTTP 200');
  const priceResults = priceFilterRes.data?.products || [];
  assert(
    priceResults.every((p) => p.price <= 500),
    'Max price filter strictly limits products to <= ₹500'
  );

  // Test 4.5: Filter by inStock=true
  const stockFilterRes = await request('/api/products?inStock=true');
  assert(stockFilterRes.status === 200, 'Filter inStock=true returns HTTP 200');
  const stockResults = stockFilterRes.data?.products || [];
  assert(
    stockResults.every((p) => p.inStock === true),
    'In-stock filter returns only available inventory items'
  );

  // Test 4.6: Sorting: price-asc
  const sortAscRes = await request('/api/products?sort=price&order=asc');
  assert(sortAscRes.status === 200, 'Sort price ascending returns HTTP 200');
  const sortAscItems = sortAscRes.data?.products || [];
  if (sortAscItems.length >= 2) {
    assert(sortAscItems[0].price <= sortAscItems[1].price, 'Price ascending sort orders low to high');
  }

  // --------------------------------------------------------------------------
  // SUITE 5: CHECKOUT, ORDERS & TAX INVOICE
  // --------------------------------------------------------------------------
  console.log('\n▶ [SUITE 5] Testing Checkout & Tax Invoice...');

  // Re-login customer to obtain active session for checkout
  const checkoutAuthRes = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: testEmail, password: testPassword }),
  });
  const checkoutCookie = extractCookie(checkoutAuthRes.headers);

  const itemToOrder = allProducts[0];
  const orderRes = await request('/api/checkout/place-order', {
    method: 'POST',
    headers: { Cookie: checkoutCookie },
    body: JSON.stringify({
      customerEmail: testEmail,
      customerPhone: testPhone,
      shippingAddress: {
        fullName: 'Rahul Sharma',
        phone: testPhone,
        addressLine1: 'Flat 402, Lotus Towers, Andheri West',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400053',
        country: 'India',
      },
      paymentMethod: 'COD',
      items: [
        {
          productId: itemToOrder.id,
          name: itemToOrder.name,
          price: itemToOrder.price,
          quantity: 1,
        },
      ],
    }),
  });

  assert(orderRes.status === 200, 'Checkout order placement returns HTTP 200', `Status: ${orderRes.status}`);
  const createdOrderId = orderRes.data?.order?.id;
  const orderNumber = orderRes.data?.order?.orderNumber;
  assert(!!createdOrderId, `Order created successfully: ${orderNumber} (ID: ${createdOrderId})`);

  // Test 5.2: Fetch Tax Invoice / Order details
  if (createdOrderId) {
    const invoiceRes = await request(`/api/account/orders/${createdOrderId}`, {
      headers: { Cookie: checkoutCookie },
    });
    assert(invoiceRes.status === 200, 'Tax Invoice / Order API returns HTTP 200');
    assert(!!invoiceRes.data?.order, 'Order details response contains order object');
    assert(invoiceRes.data?.order?.orderNumber === orderNumber, 'Invoice contains matching order number');
    assert(typeof invoiceRes.data?.order?.grandTotal === 'number', 'Tax invoice contains valid total amount');
  }

  // --------------------------------------------------------------------------
  // SUITE 6: ADMIN SECURITY & PRIVILEGE ENFORCEMENT
  // --------------------------------------------------------------------------
  console.log('\n▶ [SUITE 6] Testing Admin Security & Authorization...');

  // Test 6.1: Customer attempts to access Admin Orders
  const customerAdminOrdersRes = await request('/api/admin/orders', {
    headers: { Cookie: loginCookie },
  });
  assert(
    customerAdminOrdersRes.status === 401 || customerAdminOrdersRes.status === 403,
    'Non-admin customer cannot access /api/admin/orders (denied 401/403)',
    `Status: ${customerAdminOrdersRes.status}`
  );

  // Test 6.2: Customer attempts to create product via Admin API
  const customerCreateProductRes = await request('/api/admin/products', {
    method: 'POST',
    headers: { Cookie: loginCookie },
    body: JSON.stringify({ name: 'Hacker Product' }),
  });
  assert(
    customerCreateProductRes.status === 401 || customerCreateProductRes.status === 403,
    'Non-admin customer cannot create products via /api/admin/products (denied 401/403)',
    `Status: ${customerCreateProductRes.status}`
  );

  // Test 6.3: Valid Admin Login & Access
  const adminLoginRes = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'admin@ved-hub.in',
      password: process.env.ADMIN_SEED_PASSWORD || 'VedHubAdmin2026!',
    }),
  });
  assert(adminLoginRes.status === 200, 'Admin credentials login returns HTTP 200');
  const adminCookie = extractCookie(adminLoginRes.headers);

  if (adminCookie) {
    const adminOrdersRes = await request('/api/admin/orders', {
      headers: { Cookie: adminCookie },
    });
    assert(adminOrdersRes.status === 200, 'Authorized Admin accesses /api/admin/orders successfully');

    // Test 6.4: Admin Category creation
    const testCategorySlug = `cat-test-${Date.now()}`;
    const createCatRes = await request('/api/admin/categories', {
      method: 'POST',
      headers: { Cookie: adminCookie },
      body: JSON.stringify({
        name: 'Speciality Supplies',
        slug: testCategorySlug,
        description: 'Quality tested materials',
      }),
    });
    assert(createCatRes.status === 201 || createCatRes.status === 200, 'Admin creates new category successfully');
  }

  // --------------------------------------------------------------------------
  // SUITE 7: HTTP 200 STATUS CHECK ON ALL USER-FACING PAGES
  // --------------------------------------------------------------------------
  console.log('\n▶ [SUITE 7] Testing All User-Facing Page Routes...');

  const pagesToTest = [
    { path: '/', name: 'Home Page' },
    { path: '/search', name: 'Search Catalog & Flipkart Filter' },
    { path: '/category/printer-ink', name: 'Printer Ink Category' },
    { path: '/category/bracelets', name: 'Bracelets Category' },
    { path: '/category/hand-accessories', name: 'Hand Accessories Category' },
    { path: '/products/brother-bt5000-4-bottle-multipack', name: 'Brother BT5000 Product Details' },
    { path: '/about', name: 'About Us' },
    { path: '/contact', name: 'Contact Us' },
    { path: '/privacy', name: 'Privacy Policy' },
    { path: '/terms', name: 'Terms and Conditions' },
    { path: '/return-policy', name: 'Return Policy' },
    { path: '/auth/login', name: 'Sign In Page' },
    { path: '/auth/register', name: 'Sign Up Page' },
    { path: '/auth/forgot-password', name: 'Forgot Password Page' },
    { path: '/admin/login', name: 'Admin Login Page' },
  ];

  for (const page of pagesToTest) {
    const res = await request(page.path);
    assert(res.status === 200, `GET ${page.path} (${page.name}) returns HTTP 200 OK`, `Status: ${res.status}`);
  }

  // --------------------------------------------------------------------------
  // SUMMARY REPORT
  // --------------------------------------------------------------------------
  console.log('\n======================================================');
  console.log(`🏁 QA RESULTS: ${passed} PASSED | ${failed} FAILED`);
  console.log('======================================================');
}

runQATests().catch((err) => {
  console.error('Fatal error during QA testing:', err);
  process.exit(1);
});
