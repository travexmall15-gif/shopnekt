import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: vi.fn(),
}));

vi.mock("@/lib/site", () => ({
  getConfiguredSiteUrl: vi.fn(),
}));

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getConfiguredSiteUrl } from "@/lib/site";
import { signInWithPassword, signUpWithPassword, type AuthActionState } from "@/lib/auth/actions";

const idle: AuthActionState = { status: "idle" };

function makeForm(fields: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    fd.set(key, value);
  }
  return fd;
}

function mockedClient() {
  return vi.mocked(createSupabaseServerClient);
}

function mockedSiteUrl() {
  return vi.mocked(getConfiguredSiteUrl);
}

const validSignUpFields = {
  fullName: "Ada Lovelace",
  email: "ada@example.com",
  password: "password123",
  acceptTerms: "on",
};

beforeEach(() => {
  vi.mocked(createSupabaseServerClient).mockReset();
  vi.mocked(getConfiguredSiteUrl).mockReset();
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("signInWithPassword", () => {
  it("rejects invalid input without touching the client", async () => {
    const res = await signInWithPassword(idle, makeForm({ email: "not-an-email", password: "x" }));
    expect(res.status).toBe("error");
    expect(mockedClient()).not.toHaveBeenCalled();
  });

  it("returns an unconfigured state when Supabase is not configured", async () => {
    mockedClient().mockResolvedValue(null as never);
    const res = await signInWithPassword(
      idle,
      makeForm({ email: "ada@example.com", password: "correct-horse-1" }),
    );
    expect(res.status).toBe("unconfigured");
    expect(res.error).toMatch(/NEXT_PUBLIC_SUPABASE_URL/);
  });

  it("returns a stable message for invalid credentials — never the raw SDK text", async () => {
    mockedClient().mockResolvedValue({
      auth: {
        signInWithPassword: vi
          .fn()
          .mockResolvedValue({ error: { code: "invalid_credentials", message: "Invalid login credentials" } }),
      },
    } as never);
    const res = await signInWithPassword(
      idle,
      makeForm({ email: "ada@example.com", password: "wrong-password-1" }),
    );
    expect(res.status).toBe("error");
    expect(res.error).toBe("Invalid email or password.");
    expect(res.error).not.toMatch(/Invalid login credentials/);
  });

  it("returns a stable message for unconfirmed email — never the raw SDK text", async () => {
    mockedClient().mockResolvedValue({
      auth: {
        signInWithPassword: vi.fn().mockResolvedValue({ error: { code: "email_not_confirmed", message: "Email not confirmed" } }),
      },
    } as never);
    const res = await signInWithPassword(
      idle,
      makeForm({ email: "ada@example.com", password: "any-password-1" }),
    );
    expect(res.status).toBe("error");
    expect(res.error).toMatch(/confirm your email/i);
  });
});

describe("signUpWithPassword", () => {
  it("rejects invalid input without touching the client", async () => {
    const res = await signUpWithPassword(
      idle,
      makeForm({ fullName: "A", email: "not-an-email", password: "short", acceptTerms: "off" }),
    );
    expect(res.status).toBe("error");
    expect(mockedClient()).not.toHaveBeenCalled();
  });

  it("fails with a clear configuration error when the site URL is missing — and never redirects to a default domain", async () => {
    mockedSiteUrl().mockReturnValue(null);
    const res = await signUpWithPassword(idle, makeForm(validSignUpFields));
    expect(res.status).toBe("unconfigured");
    expect(res.error).toMatch(/NEXT_PUBLIC_SITE_URL/);
    expect(res.error).not.toMatch(/shopnekt\.vercel\.app/);
    // Supabase must not be contacted when the site URL is missing.
    expect(mockedClient()).not.toHaveBeenCalled();
  });

  it("returns a stable message for an already-registered email — never the raw SDK text", async () => {
    mockedSiteUrl().mockReturnValue("https://app.example.com");
    mockedClient().mockResolvedValue({
      auth: {
        signUp: vi.fn().mockResolvedValue({
          data: { session: null },
          error: { code: "user_already_exists", message: "User already registered" },
        }),
      },
    } as never);
    const res = await signUpWithPassword(idle, makeForm(validSignUpFields));
    expect(res.status).toBe("error");
    expect(res.error).toBe("An account with this email already exists.");
    expect(res.error).not.toMatch(/already registered/i);
  });

  it("returns a stable message for weak passwords — never the raw SDK text", async () => {
    mockedSiteUrl().mockReturnValue("https://app.example.com");
    mockedClient().mockResolvedValue({
      auth: {
        signUp: vi.fn().mockResolvedValue({
          data: { session: null },
          error: { code: "weak_password", message: "Password is too weak" },
        }),
      },
    } as never);
    const res = await signUpWithPassword(idle, makeForm(validSignUpFields));
    expect(res.status).toBe("error");
    expect(res.error).toMatch(/Password is too weak/);
  });

  it("returns a stable generic message for unmapped errors — never the raw SDK text", async () => {
    mockedSiteUrl().mockReturnValue("https://app.example.com");
    mockedClient().mockResolvedValue({
      auth: {
        signUp: vi.fn().mockResolvedValue({
          data: { session: null },
          error: { code: "some_unmapped_code", message: "raw SDK explosion" },
        }),
      },
    } as never);
    const res = await signUpWithPassword(idle, makeForm(validSignUpFields));
    expect(res.status).toBe("error");
    expect(res.error).toBe("Unable to create your account right now. Please try again.");
    expect(res.error).not.toMatch(/raw SDK/);
  });

  it("passes the configured site URL to emailRedirectTo in the sign-up request", async () => {
    mockedSiteUrl().mockReturnValue("https://app.example.com");
    const signUp = vi.fn().mockResolvedValue({ data: { session: null }, error: null });
    mockedClient().mockResolvedValue({ auth: { signUp } } as never);
    const res = await signUpWithPassword(idle, makeForm(validSignUpFields));
    expect(res.status).toBe("success");
    expect(signUp).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "ada@example.com",
        options: expect.objectContaining({
          emailRedirectTo: "https://app.example.com/auth/callback",
        }),
      }),
    );
  });
});
