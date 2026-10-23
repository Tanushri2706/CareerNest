const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:5000';

async function runTests() {
  console.log('================================================================');
  console.log('   FULL STACK JOB PORTAL: COMPLETE END-TO-END VERIFICATION');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = '') {
    if (condition) {
      console.log(`  ✓ [PASS] ${testName}${details ? ' - ' + details : ''}`);
      passed++;
    } else {
      console.error(`  ✗ [FAIL] ${testName}${details ? ' - ' + details : ''}`);
      failed++;
      throw new Error(`Assertion failed: ${testName}`);
    }
  }

  try {
    // -------------------------------------------------------------------------
    // 1. Health check
    // -------------------------------------------------------------------------
    const health = await fetch(`${BASE_URL}/`).then((r) => r.json());
    assert(health.success === true, '1. Server Health Check', health.message);

    // -------------------------------------------------------------------------
    // 2. Candidate Registration with unique email
    // -------------------------------------------------------------------------
    const uniqueEmail = `candidate_${Date.now()}@example.com`;
    const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alex Explorer',
        email: uniqueEmail,
        password: 'password123',
        phone: '1234567890',
        role: 'user'
      })
    }).then((r) => r.json());
    assert(regRes.success === true && regRes.data?.token, '2. Candidate Registration', `Registered: ${uniqueEmail}`);
    const candidateToken = regRes.data.token;
    const candidateId = regRes.data._id;

    // -------------------------------------------------------------------------
    // 3. Validation failure: Short password (< 6 chars)
    // -------------------------------------------------------------------------
    const invalidRegRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Invalid User',
        email: 'invalid@example.com',
        password: '123'
      })
    });
    const invalidRegData = await invalidRegRes.json();
    assert(invalidRegRes.status === 400 && invalidRegData.success === false, '3. Input Validation Check (Short Password Rejected)', `Status: ${invalidRegRes.status}`);

    // -------------------------------------------------------------------------
    // 4. Duplicate registration check (Expect 409 Conflict)
    // -------------------------------------------------------------------------
    const dupRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Duplicate Alex',
        email: uniqueEmail,
        password: 'password123'
      })
    });
    const dupData = await dupRes.json();
    assert(dupRes.status === 409 && dupData.success === false, '4. Duplicate Registration Rejection (409 Conflict)', dupData.message);

    // -------------------------------------------------------------------------
    // 5. Candidate Login with valid credentials
    // -------------------------------------------------------------------------
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: uniqueEmail, password: 'password123' })
    }).then((r) => r.json());
    assert(loginRes.success === true && loginRes.data?.token, '5. Candidate Authentication Login', `Welcome ${loginRes.data?.name}`);

    // -------------------------------------------------------------------------
    // 6. Login failure with incorrect password (Expect 401)
    // -------------------------------------------------------------------------
    const badLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: uniqueEmail, password: 'wrongpassword' })
    });
    const badLoginData = await badLoginRes.json();
    assert(badLoginRes.status === 401 && badLoginData.success === false, '6. Login Failure on Wrong Password (401 Unauthorized)', badLoginData.message);

    // -------------------------------------------------------------------------
    // 7. Session restoration & Profile Retrieval (/api/auth/me & /api/users/profile)
    // -------------------------------------------------------------------------
    const meRes = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${candidateToken}` }
    }).then((r) => r.json());
    assert(meRes.success === true && meRes.data?.email === uniqueEmail, '7. Session Restoration (GET /api/auth/me)', meRes.data.email);

    // -------------------------------------------------------------------------
    // 8. Authentication persistence across multiple calls (Profile Update)
    // -------------------------------------------------------------------------
    const updateProfileRes = await fetch(`${BASE_URL}/api/users/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${candidateToken}`
      },
      body: JSON.stringify({
        profile: {
          skills: ['React.js', 'Node.js', 'TypeScript', 'MongoDB'],
          bio: 'Automated Test Engineer'
        }
      })
    }).then((r) => r.json());
    assert(updateProfileRes.success === true && updateProfileRes.data.profile.skills.includes('TypeScript'), '8. Auth Persistence on Profile Update', 'Updated Skills and Bio');

    // -------------------------------------------------------------------------
    // 9. Employer Login (Seed Employer: employer@example.com)
    // -------------------------------------------------------------------------
    const empLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'employer@example.com', password: 'password123' })
    }).then((r) => r.json());
    assert(empLoginRes.success === true && empLoginRes.data.role === 'employer', '9. Employer Authentication', `Logged in as: ${empLoginRes.data.email}`);
    const empToken = empLoginRes.data.token;

    // -------------------------------------------------------------------------
    // 10. Search and Filter Jobs
    // -------------------------------------------------------------------------
    const jobsRes = await fetch(`${BASE_URL}/api/jobs`).then((r) => r.json());
    assert(jobsRes.success === true && Array.isArray(jobsRes.data), '10. Public Jobs Retrieval', `Found ${jobsRes.count} active jobs`);

    // -------------------------------------------------------------------------
    // 11. Employer Job Creation (POST /api/jobs)
    // -------------------------------------------------------------------------
    const testJobTitle = `Cloud Architect Node ${Date.now()}`;
    const newJobRes = await fetch(`${BASE_URL}/api/jobs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${empToken}`
      },
      body: JSON.stringify({
        title: testJobTitle,
        company: 'Apex Cloud Systems',
        description: 'Design resilient multi-cloud cluster infrastructure.',
        location: 'Remote',
        salary: '$160,000 - $190,000',
        jobType: 'Remote',
        category: 'Backend',
        skills: ['Kubernetes', 'Docker', 'AWS', 'Go']
      })
    }).then((r) => r.json());
    assert(newJobRes.success === true && newJobRes.data?._id, '11. Employer Create Job Post', `Created: ${testJobTitle}`);
    const createdJobId = newJobRes.data._id;

    // -------------------------------------------------------------------------
    // 12. Candidate Applies for Job (POST /api/applications)
    // -------------------------------------------------------------------------
    const applyRes = await fetch(`${BASE_URL}/api/applications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${candidateToken}`
      },
      body: JSON.stringify({
        jobId: createdJobId,
        coverLetter: 'I have 5 years experience managing Kubernetes clusters.',
        resume: 'https://example.com/resumes/alex_cloud.pdf'
      })
    }).then((r) => r.json());
    assert(applyRes.success === true && applyRes.data?._id, '12. Candidate Job Application Submission', applyRes.message);
    const createdAppId = applyRes.data._id;

    // -------------------------------------------------------------------------
    // 13. Duplicate Application Prevention (Expect 409 Conflict)
    // -------------------------------------------------------------------------
    const dupApplyRes = await fetch(`${BASE_URL}/api/applications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${candidateToken}`
      },
      body: JSON.stringify({
        jobId: createdJobId,
        coverLetter: 'Duplicate second attempt...'
      })
    });
    const dupApplyData = await dupApplyRes.json();
    assert(dupApplyRes.status === 409 && dupApplyData.success === false, '13. Duplicate Application Rejection Check (409 Conflict)', dupApplyData.message);

    // -------------------------------------------------------------------------
    // 14. View Candidate Applications (GET /api/applications/my)
    // -------------------------------------------------------------------------
    const myAppRes = await fetch(`${BASE_URL}/api/applications/my`, {
      headers: { Authorization: `Bearer ${candidateToken}` }
    }).then((r) => r.json());
    const foundApp = myAppRes.data?.find((a) => (a.job?._id || a.job) === createdJobId);
    assert(foundApp !== undefined && foundApp.status === 'Applied', '14. Candidate Application Status Tracking', `Status: ${foundApp?.status}`);

    // -------------------------------------------------------------------------
    // 15. Employer Reviews Applicants and Updates Status (GET /api/applications/job/:id & PUT /api/applications/:id/status)
    // -------------------------------------------------------------------------
    const jobAppRes = await fetch(`${BASE_URL}/api/applications/job/${createdJobId}`, {
      headers: { Authorization: `Bearer ${empToken}` }
    }).then((r) => r.json());
    assert(jobAppRes.success === true && jobAppRes.count >= 1, '15a. Employer Get Job Applications', `Applicants count: ${jobAppRes.count}`);

    const statusUpdateRes = await fetch(`${BASE_URL}/api/applications/${createdAppId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${empToken}`
      },
      body: JSON.stringify({ status: 'Shortlisted' })
    }).then((r) => r.json());
    assert(statusUpdateRes.success === true && statusUpdateRes.data.status === 'Shortlisted', '15b. Employer Update Applicant Status to Shortlisted', statusUpdateRes.message);

    // -------------------------------------------------------------------------
    // 16. Security: Unauthorized access without token (Expect 401)
    // -------------------------------------------------------------------------
    const unauthRes = await fetch(`${BASE_URL}/api/applications/my`);
    const unauthData = await unauthRes.json();
    assert(unauthRes.status === 401 && unauthData.success === false, '16. Security: Deny Access Without Token (401)', unauthData.message);

    // -------------------------------------------------------------------------
    // 17. Security: Invalid or Malformed JWT (Expect 401)
    // -------------------------------------------------------------------------
    const invalidTokenRes = await fetch(`${BASE_URL}/api/applications/my`, {
      headers: { Authorization: 'Bearer this_is_an_invalid_fake_token_12345' }
    });
    const invalidTokenData = await invalidTokenRes.json();
    assert(invalidTokenRes.status === 401 && invalidTokenData.success === false, '17. Security: Deny Access With Invalid JWT (401)', invalidTokenData.message);

    // -------------------------------------------------------------------------
    // 18. Security: Role guard - Candidate cannot access employer functions (Expect 403)
    // -------------------------------------------------------------------------
    const candPostJobRes = await fetch(`${BASE_URL}/api/jobs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${candidateToken}`
      },
      body: JSON.stringify({
        title: 'Unauthorized Candidate Job',
        company: 'Hacker Inc',
        description: 'Should fail',
        location: 'Remote',
        salary: '$100,000',
        category: 'Development'
      })
    });
    const candPostJobData = await candPostJobRes.json();
    assert(candPostJobRes.status === 403 && candPostJobData.success === false, '18. Security: Candidate Forbidden from Employer Endpoints (403)', candPostJobData.message);

    // -------------------------------------------------------------------------
    // 19. Security: Cross-Employer Ownership Protection (Expect 403)
    // -------------------------------------------------------------------------
    // Register a second employer
    const emp2Res = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Second Employer',
        email: `emp2_${Date.now()}@example.com`,
        password: 'password123',
        role: 'employer'
      })
    }).then((r) => r.json());
    const emp2Token = emp2Res.data.token;

    // Employer 2 tries to delete Employer 1's job
    const unauthorizedDeleteRes = await fetch(`${BASE_URL}/api/jobs/${createdJobId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${emp2Token}` }
    });
    const unauthorizedDeleteData = await unauthorizedDeleteRes.json();
    assert(unauthorizedDeleteRes.status === 403 && unauthorizedDeleteData.success === false, '19. Security: Cross-Employer Job Ownership Validation (403)', unauthorizedDeleteData.message);

    // -------------------------------------------------------------------------
    // 20. Cleanup: Employer 1 successfully deletes the test job
    // -------------------------------------------------------------------------
    const cleanupDeleteRes = await fetch(`${BASE_URL}/api/jobs/${createdJobId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${empToken}` }
    }).then((r) => r.json());
    assert(cleanupDeleteRes.success === true, '20. Data Cleanup: Authorized Employer Deletes Test Job', cleanupDeleteRes.message);

    console.log('\n================================================================');
    console.log(`   TEST EXECUTION SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log('   ALL E2E WORKFLOW CHECKS COMPLETED SUCCESSFULLY!');
    console.log('================================================================\n');

  } catch (err) {
    console.error('\n❌ Test Suite Aborted with Error:', err.message);
    process.exit(1);
  }
}

runTests();
