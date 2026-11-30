import { describe, it } from "node:test";
import assert from "node:assert/strict";

describe("Safety Net: Core Data Layer & Schemas", async () => {
  const { EnquirySubmissionSchema, MovieItemInputSchema, MusicItemInputSchema } = await import("@music-label/shared");
  const { db } = await import("./lib/mock-data.js");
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
