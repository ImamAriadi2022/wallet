// Test script for Travel & Wishlist Domain API
// Run: node scripts/test-travel-wishlist-domain.mjs [access_token]
// Requires: dev server running on http://localhost:3000

const BASE = 'http://localhost:3000/api';

async function request(method, path, token, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const url = path.startsWith('http') ? path : `${BASE}${path}`;
  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, ...data };
}

async function run() {
  let token = process.argv[2];

  if (!token) {
    console.log('Logging in...');
    const login = await request('POST', '/auth/login', null, {
      usernameOrEmail: 'testuser',
      password: 'test123456',
    });
    if (!login.success) {
      console.error('Login failed. Provide a token or register first.');
      process.exit(1);
    }
    token = login.data.accessToken;
    console.log('Login success\n');
  }

  let passed = 0, total = 0;
  function check(name, result) {
    total++;
    if (result.success) {
      console.log(`   OK ${name}`);
      passed++;
    } else {
      console.log(`   FAIL ${name}: ${result.message || JSON.stringify(result)}`);
    }
  }

  // 1. Trip CRUD
  console.log('Trips');
  const trip = await request('POST', '/trips', token, {
    title: 'Liburan Bali',
    destination: 'Bali',
    description: 'Liburan keluarga',
    status: 'PLANNING',
    budget: 5000000,
  });
  check('Create Trip', trip);
  const tripId = trip.data?.id;

  const trips = await request('GET', '/trips', token);
  check('List Trips', trips);

  if (tripId) {
    const tripGet = await request('GET', `/trips/${tripId}`, token);
    check('Get Trip by ID', tripGet);

    const tripUpd = await request('PUT', `/trips/${tripId}`, token, { status: 'SAVING', budget: 6000000 });
    check('Update Trip', tripUpd);
  }

  // 2. Trip Summary
  console.log('\nTrip Summary');
  const summary = await request('GET', '/trips/summary', token);
  check('Travel Summary', summary);
  if (summary.success) {
    console.log(`   Trips: ${summary.data.totalTrips}, Active: ${summary.data.activeTrips}, Budget: ${summary.data.totalBudget}`);
  }

  // 3. Trip Checklist CRUD
  console.log('\nTrip Checklist');
  const cl = await request('POST', `/trips/${tripId}/checklist`, token, { title: 'Passport', category: 'DOCUMENT' });
  check('Create Checklist Item', cl);
  const clId = cl.data?.id;

  const cls = await request('GET', `/trips/${tripId}/checklist`, token);
  check('List Checklist Items', cls);

  if (clId) {
    const clUpd = await request('PUT', `/trips/checklist/${clId}?tripId=${tripId}`, token, { isCompleted: true });
    check('Update Checklist Item', clUpd);
  }

  // 4. Trip Research CRUD
  console.log('\nTrip Research');
  const rs = await request('POST', `/trips/${tripId}/research`, token, { title: 'Tiket Pesawat', type: 'FLIGHT', provider: 'Garuda', price: 1500000 });
  check('Create Research Item', rs);
  const rsId = rs.data?.id;

  const rss = await request('GET', `/trips/${tripId}/research`, token);
  check('List Research Items', rss);

  if (rsId) {
    const rsUpd = await request('PUT', `/trips/research/${rsId}?tripId=${tripId}`, token, { price: 1200000 });
    check('Update Research Item', rsUpd);
  }

  // 5. Trip Agenda CRUD
  console.log('\nTrip Agenda');
  const ag = await request('POST', `/trips/${tripId}/agenda`, token, { title: 'Check-in Hotel', location: 'Hotel B', agendaDate: '2026-07-15' });
  check('Create Agenda Item', ag);
  const agId = ag.data?.id;

  const ags = await request('GET', `/trips/${tripId}/agenda`, token);
  check('List Agenda Items', ags);

  if (agId) {
    const agUpd = await request('PUT', `/trips/agenda/${agId}?tripId=${tripId}`, token, { notes: 'Bring booking confirmation' });
    check('Update Agenda Item', agUpd);
  }

  // 6. Trip Review
  console.log('\nTrip Review');
  const rv = await request('POST', `/trips/${tripId}/review`, token, { rating: 5, review: 'Amazing trip!', totalSpent: 4500000 });
  check('Create/Update Review', rv);

  const rvGet = await request('GET', `/trips/${tripId}/review`, token);
  check('Get Review', rvGet);

  if (rvGet.data?.id) {
    const rvUpd = await request('PUT', `/trips/review/${rvGet.data.id}?tripId=${tripId}`, token, { review: 'Even better than expected!' });
    check('Update Review', rvUpd);
  }

  // 7. Budget Analysis
  console.log('\nBudget Analysis');
  const ba = await request('GET', `/trips/${tripId}/budget-analysis`, token);
  check('Budget Analysis', ba);
  if (ba.success) console.log(`   Usage: ${ba.data.usagePercent}%, Status: ${ba.data.status}`);

  // 8. Wishlist CRUD
  console.log('\nWishlist');
  const wl = await request('POST', '/wishlist', token, {
    title: 'MacBook Pro',
    description: 'For development',
    targetPrice: 25000000,
    currentPrice: 22000000,
    priority: 'HIGH',
    status: 'PLANNING',
  });
  check('Create Wishlist Item', wl);
  const wlId = wl.data?.id;

  const wls = await request('GET', '/wishlist', token);
  check('List Wishlist Items', wls);

  if (wlId) {
    const wlGet = await request('GET', `/wishlist/${wlId}`, token);
    check('Get Wishlist by ID', wlGet);

    const wlUpd = await request('PUT', `/wishlist/${wlId}`, token, { priority: 'URGENT' });
    check('Update Wishlist', wlUpd);
  }

  // 9. Wishlist Links CRUD
  console.log('\nWishlist Links');
  const link = await request('POST', `/wishlist/${wlId}/links`, token, { platform: 'TOKOPEDIA', url: 'https://tokopedia.com/macbook' });
  check('Create Link', link);
  const linkId = link.data?.id;

  const links = await request('GET', `/wishlist/${wlId}/links`, token);
  check('List Links', links);

  if (linkId) {
    const linkUpd = await request('PUT', `/wishlist/links/${linkId}?wishlistId=${wlId}`, token, { url: 'https://tokopedia.com/macbook-pro' });
    check('Update Link', linkUpd);
  }

  // 10. Wishlist Summary
  console.log('\nWishlist Summary');
  const wlSummary = await request('GET', '/wishlist/summary', token);
  check('Wishlist Summary', wlSummary);
  if (wlSummary.success) console.log(`   Total: ${wlSummary.data.totalWishlist}, Ready: ${wlSummary.data.readyToBuy}, Saved: ${wlSummary.data.totalSaved}`);

  // 11. Travel Saving (if finance account exists)
  console.log('\nTravel Saving');
  const accts = await request('GET', '/finance/accounts', token);
  const acctId = accts.data?.[0]?.id;
  if (acctId && tripId) {
    const save = await request('POST', `/trips/${tripId}/save`, token, { amount: 100000, accountId: acctId });
    check('Travel Saving', save);
  } else {
    console.log('   SKIP Travel Saving (no finance account)');
  }

  // 12. Wishlist Saving
  if (acctId && wlId) {
    const wlSave = await request('POST', `/wishlist/${wlId}/save`, token, { amount: 50000, accountId: acctId });
    check('Wishlist Saving', wlSave);
  } else {
    console.log('   SKIP Wishlist Saving (no finance account)');
  }

  // 13. Cleanup
  console.log('\nCleanup');
  if (clId) { await request('DELETE', `/trips/checklist/${clId}?tripId=${tripId}`, token); }
  if (rsId) { await request('DELETE', `/trips/research/${rsId}?tripId=${tripId}`, token); }
  if (agId) { await request('DELETE', `/trips/agenda/${agId}?tripId=${tripId}`, token); }
  if (linkId) { await request('DELETE', `/wishlist/links/${linkId}?wishlistId=${wlId}`, token); }
  if (wlId) { await request('DELETE', `/wishlist/${wlId}`, token); }
  if (tripId) { await request('DELETE', `/trips/${tripId}`, token); }

  // Summary
  console.log(`\n=== RESULT: ${passed}/${total} tests passed ===`);
  console.log(passed === total ? 'ALL TESTS PASSED' : 'SOME TESTS FAILED');
}

run().catch(console.error);
