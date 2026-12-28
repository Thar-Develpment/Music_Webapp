import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

describe("Safety Net: Core Data Layer & Schemas", async () => {
  const { EnquirySubmissionSchema, MovieItemInputSchema, MusicItemInputSchema } = await import("@music-label/shared");
  const { getMovies, getMusicItems, getSettings, createEnquiry } = await import("./lib/supabase/service.js");

  it("should validate and load default settings", async () => {
    const settings = await getSettings();
    assert.ok(settings, "Settings must exist");
    assert.ok(settings.siteName, "Settings must have siteName");
  });

  it("should fetch movies collection", async () => {
    const movies = await getMovies();
    assert.ok(Array.isArray(movies), "Movies must return an array");
    assert.ok(movies.length > 0, "Must contain default or seeded movies");
    assert.ok(movies[0].title, "First movie must have title");
  });

  it("should fetch music items collection", async () => {
    const music = await getMusicItems();
    assert.ok(Array.isArray(music), "Music items must return an array");
    assert.ok(music.length > 0, "Must contain default or seeded tracks");
    assert.ok(music[0].title, "First track must have title");
  });

  it("should validate valid enquiry submission matching schema", async () => {
    const validPayload = {
      firstName: "Test User",
      email: "test@example.com",
      phone: "+91 9876543210",
      message: "Hello, I want to distribute my new track with One Roof.",
    };
    const parsed = EnquirySubmissionSchema.safeParse(validPayload);
    assert.equal(parsed.success, true, "Valid enquiry payload should pass validation");

    const created = await createEnquiry(validPayload);
    assert.ok(created.id, "Created enquiry should have an id");
    assert.equal(created.firstName, "Test User");
  });

  it("should reject invalid enquiry submission missing required email", () => {
    const invalidPayload = {
      firstName: "Test User",
      message: "Hello without email",
    };
    const parsed = EnquirySubmissionSchema.safeParse(invalidPayload);
    assert.equal(parsed.success, false, "Invalid payload must fail validation");
  });

  it("should validate Movie schema rejects missing fields", () => {
    const invalidMovie = {
      title: "",
    };
    const parsed = MovieItemInputSchema.safeParse(invalidMovie);
    assert.equal(parsed.success, false, "Movie without youtubeUrl should fail validation");
  });

  it("should validate Music schema rejects invalid duration or title", () => {
    const invalidMusic = {
      title: "",
    };
    const parsed = MusicItemInputSchema.safeParse(invalidMusic);
    assert.equal(parsed.success, false, "Music without artist should fail validation");
  });
});

describe("Security: Signed Session Tokens & Rate Limiting", async () => {
  const { createSignedSessionToken, verifySessionToken } = await import("./lib/auth.js");
  const { isRateLimited } = await import("./lib/rate-limit.js");
  const { extractYouTubeId, getYouTubeEmbedUrl, formatDurationSeconds, parseIsoDuration, cleanYouTubeDescription } = await import("./lib/youtube.js");

  it("should create and verify a valid HMAC session token", () => {
    const token = createSignedSessionToken({
      userId: "adm-test-1",
      email: "admin@oneroofentertainment.com",
      role: "master_admin",
    });
    const decoded = verifySessionToken(token);
    assert.ok(decoded, "Valid token must decode");
    assert.equal(decoded.userId, "adm-test-1");
    assert.equal(decoded.role, "master_admin");
  });

  it("should reject legacy static forged cookie token", () => {
    const forged = verifySessionToken("velvet_auth_session_valid_token_2026");
    assert.equal(forged, null, "Static un-signed token must be rejected");
  });

  it("should reject tampered HMAC token payload", () => {
    const token = createSignedSessionToken({
      userId: "adm-test-1",
      email: "admin@oneroofentertainment.com",
      role: "master_admin",
    });
    const [payload, sig] = token.split(".");
    const tamperedPayload = Buffer.from(
      JSON.stringify({ userId: "hacker", email: "evil@example.com", role: "master_admin", expiresAt: Date.now() + 99999 })
    ).toString("base64url");
    assert.equal(verifySessionToken(`${tamperedPayload}.${sig}`), null, "Tampered payload must fail HMAC verification");
    assert.equal(verifySessionToken(`${payload}.invalidsig`), null, "Invalid signature must fail verification");
  });

  it("should enforce IP rate limiting threshold", () => {
    const ns = `test-ns-${Date.now()}`;
    assert.equal(isRateLimited(ns, "10.0.0.1", 2, 60000), false);
    assert.equal(isRateLimited(ns, "10.0.0.1", 2, 60000), false);
    assert.equal(isRateLimited(ns, "10.0.0.1", 2, 60000), true, "3rd attempt should be rate-limited");
    assert.equal(isRateLimited(ns, "10.0.0.2", 2, 60000), false, "Different IP should not be blocked");
  });

  it("should extract YouTube IDs and use privacy-enhanced nocookie embeds", () => {
    assert.equal(extractYouTubeId("https://youtu.be/dQw4w9WgXcQ"), "dQw4w9WgXcQ");
    assert.equal(extractYouTubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ"), "dQw4w9WgXcQ");
    assert.equal(
      getYouTubeEmbedUrl("https://youtu.be/dQw4w9WgXcQ"),
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"
    );
  });

  it("should parse ISO durations and format YouTube durations accurately", () => {
    assert.equal(parseIsoDuration("PT2H5M12S"), 7512);
    assert.equal(parseIsoDuration("PT3M33S"), 213);
    assert.equal(parseIsoDuration("PT32M"), 1920);
    assert.equal(parseIsoDuration("invalid"), undefined);
    assert.equal(formatDurationSeconds(7512), "2h 05m");
    assert.equal(formatDurationSeconds(213), "3m 33s");
    assert.equal(formatDurationSeconds(1920), "32m");
    assert.equal(formatDurationSeconds(45), "45s");
    assert.equal(formatDurationSeconds(0), "");
    assert.equal(
      cleanYouTubeDescription("Great Tamil drama.\r\n\r\nFull story explained.\n#tamil #movie"),
      "Great Tamil drama.\nFull story explained."
    );
  });

  it("should keep deduplicated audio asset and no .wav bloat", () => {
    const audioDir = path.join(process.cwd(), "apps", "web", "public", "audio");
    const files = fs.readdirSync(audioDir);
    assert.equal(files.includes("track-1.mp3"), true, "Canonical track-1.mp3 must exist");
    assert.equal(files.some((f) => f.endsWith(".wav")), false, "No .wav bloat should remain");
    assert.equal(files.length, 1, "Only 1 deduplicated placeholder track should exist");
  });
});
