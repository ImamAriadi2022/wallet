// Test script for Finance Domain API
// Run: node scripts/test-finance-domain.mjs [access_token]
// Requires: dev server running on http://localhost:3000

const BASE = 'http://localhost:3000/api/finance';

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
    console.log('🔑 Logging in...');
    const login = await request('POST', 'http://localhost:3000/api/auth/login', null, {
      usernameOrEmail: 'testuser',
      password: 'test123456',
    });
    if (!login.success) {
      console.error('❌ Login failed. Provide a token or register first.');
      process.exit(1);
    }
    token = login.data.accessToken;
    console.log('✅ Login success\n');
  }

  let passed = 0, total = 0;
  function check(name, result) {
    total++;
    if (result.success) {
      console.log(`   ✅ ${name}`);
      passed++;
    } else {
      console.log(`   ❌ ${name}: ${result.message}`);
    }
  }

  // 1. Test Account CRUD
  console.log('📋 Accounts');
  const acct = await request('POST', '/accounts', token, { name: 'Bank BCA', type: 'BANK', currency: 'IDR', balance: 0 });
  check('Create Account', acct);

  const accts = await request('GET', '/accounts', token);
  check('List Accounts', accts);
  const accountId = accts.data?.[0]?.id || acct.data?.id;

  if (accountId) {
    const acctGet = await request('GET', `/accounts/${accountId}`, token);
    check('Get Account by ID', acctGet);

    const acctUpd = await request('PUT', `/accounts/${accountId}`, token, { name: 'Bank BCA Updated' });
    check('Update Account', acctUpd);
  }

  // 2. Test Transaction CRUD
  console.log('\n📋 Transactions');
  const tx = await request('POST', '/transactions', token, {
    accountId, type: 'INCOME', amount: 100000, description: 'Gaji', category: 'Salary',
  });
  check('Create INCOME Transaction', tx);

  const tx2 = await request('POST', '/transactions', token, {
    accountId, type: 'EXPENSE', amount: 25000, description: 'Makan', category: 'Food',
  });
  check('Create EXPENSE Transaction', tx2);

  const txs = await request('GET', `/transactions?page=1&limit=5`, token);
  check('List Transactions', txs);

  const txsFilter = await request('GET', `/transactions?type=INCOME`, token);
  check('Filter by type=INCOME', txsFilter);

  const txsDate = await request('GET', `/transactions?startDate=2026-01-01&endDate=2026-12-31`, token);
  check('Filter by date range', txsDate);

  const txsSearch = await request('GET', `/transactions?q=Gaji`, token);
  check('Search transactions', txsSearch);

  const txId = txs.data?.[0]?.id;
  if (txId) {
    const txGet = await request('GET', `/transactions/${txId}`, token);
    check('Get Transaction by ID', txGet);

    const txUpd = await request('PUT', `/transactions/${txId}`, token, { description: 'Gaji Updated' });
    check('Update Transaction', txUpd);
  }

  // 3. Test Transfer (needs 2 accounts)
  console.log('\n📋 Transfer');
  const acct2 = await request('POST', '/accounts', token, { name: 'Cash', type: 'CASH', currency: 'IDR' });
  if (acct2.success) {
    const transfer = await request('POST', '/transactions', token, {
      accountId, toAccountId: acct2.data.id, type: 'TRANSFER', amount: 50000, description: 'Transfer test',
    });
    check('Atomic Transfer', transfer);
  }

  // 4. Test Holdings CRUD
  console.log('\n📋 Holdings');
  const h = await request('POST', '/holdings', token, { name: 'Emas Antam', type: 'GOLD', quantity: 10, averagePrice: 1000000, currentPrice: 1100000 });
  check('Create Holding', h);

  const hs = await request('GET', '/holdings', token);
  check('List Holdings', hs);

  const hId = hs.data?.[0]?.id;
  if (hId) {
    const hGet = await request('GET', `/holdings/${hId}`, token);
    check('Get Holding by ID', hGet);

    const hUpd = await request('PUT', `/holdings/${hId}`, token, { currentPrice: 1200000 });
    check('Update Holding', hUpd);
  }

  // 5. Test Debts CRUD
  console.log('\n📋 Debts');
  const d = await request('POST', '/debts', token, { name: 'Pinjaman', type: 'DEBT', amount: 10000000, remainingAmount: 5000000, status: 'ACTIVE' });
  check('Create Debt', d);

  const ds = await request('GET', '/debts', token);
  check('List Debts', ds);

  const dId = ds.data?.[0]?.id;
  if (dId) {
    const dGet = await request('GET', `/debts/${dId}`, token);
    check('Get Debt by ID', dGet);

    const dUpd = await request('PUT', `/debts/${dId}`, token, { status: 'PAID' });
    check('Update Debt', dUpd);
  }

  // 6. Test Summary & Dashboard
  console.log('\n📋 Summary & Dashboard');
  const summary = await request('GET', '/summary', token);
  check('Financial Summary', summary);
  if (summary.success) console.log(`   Balance: ${summary.data.totalBalance}, Income: ${summary.data.totalIncome}, Expense: ${summary.data.totalExpense}`);

  const dashboard = await request('GET', '/dashboard', token);
  check('Dashboard Stats', dashboard);
  if (dashboard.success) console.log(`   Monthly: Income=${dashboard.data.monthlyIncome}, Expense=${dashboard.data.monthlyExpense}`);

  // Summary
  console.log(`\n=== RESULT: ${passed}/${total} tests passed ===`);
  console.log(passed === total ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED');

  // Cleanup test data
  if (accountId) {
    await request('DELETE', `/accounts/${accountId}`, token);
  }
}

run().catch(console.error);
