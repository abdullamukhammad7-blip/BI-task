async function testApi() {
  try {
    // 1. Login
    console.log('Logging in...');
    const loginRes = await fetch('http://127.0.0.1:4000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        login: 'admin@demo.com',
        password: 'Password123!'
      })
    });
    
    if (!loginRes.ok) {
      const text = await loginRes.text();
      throw new Error(`Login failed: ${loginRes.status} ${text}`);
    }

    const loginData = await loginRes.json();
    const token = loginData.token;
    console.log('Login successful. Token obtained.');

    // 2. Get Users
    console.log('Fetching users...');
    const usersRes = await fetch('http://127.0.0.1:4000/api/users', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (!usersRes.ok) {
      const text = await usersRes.text();
      throw new Error(`Get Users failed: ${usersRes.status} ${text}`);
    }

    const usersData = await usersRes.json();
    console.log('Users fetched successfully:', usersData.users.length);
    if (usersData.users.length > 0) {
      console.log('First user:', usersData.users[0]);
    }

    // 3. Get Departments
    console.log('Fetching departments...');
    const deptsRes = await fetch('http://127.0.0.1:4000/api/departments', {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!deptsRes.ok) {
      const text = await deptsRes.text();
      throw new Error(`Get Departments failed: ${deptsRes.status} ${text}`);
    }

    const deptsData = await deptsRes.json();
    console.log('Departments fetched successfully:', deptsData.departments.length);

  } catch (error) {
    console.error('API Test Failed:', error.message);
  }
}

testApi();
