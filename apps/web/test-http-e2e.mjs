import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import path from "node:path";

const PORT = 3099;
const BASE_URL = `http://127.0.0.1:${PORT}`;

async function waitForServer(timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE_URL}/api/public/settings`);
      if (res.ok) return;
    } catch {
      // server still booting
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for Next.js server on port ${PORT}`);
}

async function runTests() {
  const webDir = path.join(process.cwd(), "apps", "web");
  const nextBin = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next");

  const server = spawn(process.execPath, [nextBin, "start", "-p", String(PORT), "-H", "127.0.0.1"], {
    cwd: webDir,
    env: {
      ...process.env,
      NODE_ENV: "production",
      ADMIN_EMAIL: "admin@oneroofentertainment.com",
      ADMIN_PASSWORD: "TestStrongPassword_2026!",
      ADMIN_SESSION_SECRET: "test_hmac_signing_secret_minimum_32_bytes_2026",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  let stderr = "";
  server.stderr?.on("data", (chunk) => {
    stderr += chunk.toString();
  });

  try {
    await waitForServer();

    // 1. Public pages & security headers
    for (const route of ["/", "/movies", "/music", "/gallery", "/about", "/contact"]) {
      const res = await fetch(`${BASE_URL}${route}`);
      assert.equal(res.status, 200, `GET ${route} should return 200`);
      if (route === "/") {
        assert.equal(res.headers.get("x-frame-options"), "DENY");
        assert.equal(res.headers.get("x-content-type-options"), "nosniff");
        const html = await res.text();
        assert.ok(html.includes("One Roof"), "Home page should contain One Roof branding");
      }
    }
    console.log("✔ Public pages & security headers passed");

    // 2. Unauthenticated & forged cookie checks
    const unauthMovies = await fetch(`${BASE_URL}/api/admin/movies`);
    assert.equal(unauthMovies.status, 401, "Unauthenticated /api/admin/movies must return 401");

    const forgedMovies = await fetch(`${BASE_URL}/api/admin/movies`, {
      headers: { Cookie: "admin_session=velvet_auth_session_valid_token_2026" },
    });
    assert.equal(forgedMovies.status, 401, "Legacy static cookie must return 401");

    const unauthUpload = await fetch(`${BASE_URL}/api/admin/upload`, { method: "POST" });
    assert.equal(unauthUpload.status, 401, "Unauthenticated /api/admin/upload must return 401");
    console.log("✔ Unauthenticated & forged token rejections passed");

    // 3. Admin login & authenticated requests
    const badLogin = await fetch(`${BASE_URL}/api/admin/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "admin@oneroofentertainment.com", password: "wrong" }),
    });
    assert.equal(badLogin.status, 401, "Wrong password must return 401");

    const goodLogin = await fetch(`${BASE_URL}/api/admin/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@oneroofentertainment.com",
        password: "TestStrongPassword_2026!",
      }),
    });
    assert.equal(goodLogin.status, 200, "Valid admin login must return 200");

    const setCookieHeader = goodLogin.headers.get("set-cookie") || "";
    const match = setCookieHeader.match(/admin_session=([^;]+)/);
    assert.ok(match, "Login must set admin_session cookie");
    const cookieHeader = `admin_session=${match[1]}`;

    const authMovies = await fetch(`${BASE_URL}/api/admin/movies`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(authMovies.status, 200, "Authenticated /api/admin/movies must return 200");
    console.log("✔ Admin login & authenticated session roundtrip passed");

    // 4. Upload extension guard
    const form = new FormData();
    form.append("file", new Blob(["<svg></svg>"], { type: "image/svg+xml" }), "xss.svg");
    const badUpload = await fetch(`${BASE_URL}/api/admin/upload`, {
      method: "POST",
      headers: { Cookie: cookieHeader },
      body: form,
    });
    assert.equal(badUpload.status, 400, "Disallowed .svg upload must be rejected with 400");
    console.log("✔ Upload allow-list guard passed");

    // 5. Public enquiry validation & rate limiting
    const badEnquiry = await fetch(`${BASE_URL}/api/public/enquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.41" },
      body: JSON.stringify({ firstName: "No Email" }),
    });
    assert.equal(badEnquiry.status, 400, "Invalid enquiry must return 400");

    for (let i = 0; i < 5; i++) {
      const okEnq = await fetch(`${BASE_URL}/api/public/enquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.42" },
        body: JSON.stringify({
          firstName: `Tester ${i}`,
          email: "tester@example.com",
          phone: "+91 9876543210",
          message: "Testing public enquiry rate limiter.",
        }),
      });
      assert.equal(okEnq.status, 200, `Enquiry #${i + 1} should succeed`);
    }

    const rateLimitedEnq = await fetch(`${BASE_URL}/api/public/enquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.42" },
      body: JSON.stringify({
        firstName: "Blocked",
        email: "tester@example.com",
        phone: "+91 9876543210",
        message: "Should trigger 429 rate limit.",
      }),
    });
    assert.equal(rateLimitedEnq.status, 429, "6th enquiry from same IP must return 429");
    console.log("✔ Public enquiry validation & IP rate limiting passed");
  } catch (err) {
    if (stderr) console.error("Server stderr:", stderr);
    throw err;
  } finally {
    server.kill();
  }
}

runTests().catch((err) => {
  console.error("HTTP E2E suite failed:", err);
  process.exit(1);
});
