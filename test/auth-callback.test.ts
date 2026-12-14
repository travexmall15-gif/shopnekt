import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: vi.fn(),
}));

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { GET } from "@/app/auth/callback/route";
import { safeRedirectPath } from "@/lib/auth/redirect";

const ORIGIN = "http://localhost:3000";

describe("safeRedirectPath", () => {
  it("allows same-origin absolute paths", () => {
    expect(safeRedirectPath("/profile", ORIGIN)).toBe("/profile");
    expect(safeRedirectPath("/", ORIGIN)).toBe("/");
    expect(safeRedirectPath("/market?cat=fashion", ORIGIN)).toBe("/market?cat=fashion");
  });

  it("preserves query string and hash of same-origin paths", () => {
    expect(safeRedirectPath("/profile?tab=orders#top", ORIGIN)).toBe("/profile?tab=orders#top");
  });

  it("accepts an absolute URL that matches the application origin", () => {
    expect(safeRedirectPath("http://localhost:3000/profile", ORIGIN)).toBe("/profile");
  });

  it("rejects absolute external URLs", () => {
    expect(safeRedirectPath("https://evil.com/steal", ORIGIN)).toBe("/");
    expect(safeRedirectPath("http://evil.com/phish", ORIGIN)).toBe("/");
  });

  it("rejects protocol-relative URLs", () => {
    expect(safeRedirectPath("//evil.com/phish", ORIGIN)).toBe("/");
  });

  it("rejects backslash smuggling", () => {
    expect(safeRedirectPath("/\\evil.com", ORIGIN)).toBe("/");
  });

  it("rejects URLs whose hostname shares the origin as a domain suffix", () => {
    expect(safeRedirectPath("http://localhost:3000.evil.com/phish", ORIGIN)).toBe("/");
  });

  it("rejects missing, blank, or unparsable input", () => {
    expect(safeRedirectPath(null, ORIGIN)).toBe("/");
    expect(safeRedirectPath(undefined, ORIGIN)).toBe("/");
    expect(safeRedirectPath("", ORIGIN)).toBe("/");
    expect(safeRedirectPath("   ", ORIGIN)).toBe("/");
    expect(safeRedirectPath("http://", ORIGIN)).toBe("/");
  });

  it("returns '/' when the origin is unconfigured", () => {
    expect(safeRedirectPath("/profile", "")).toBe("/");
  });
});

function mockClientWithExchange(error: unknown) {
  vi.mocked(createSupabaseServerClient).mockResolvedValue({
    auth: {
      exchangeCodeForSession: vi.fn().mockResolvedValue({ error }),
    },
  } as never);
}

describe("auth callback route", () => {
  beforeEach(() => {
    vi.mocked(createSupabaseServerClient).mockReset();
  });

  it("redirects to /login when no code is present", async () => {
    const res = await GET(new Request(`${ORIGIN}/auth/callback?next=/profile`));
    expect(res.status).toBe(307);
    const location = new URL(res.headers.get("location")!);
    expect(location.origin).toBe(ORIGIN);
    expect(location.pathname).toBe("/login");
  });

  it("redirects to a validated same-origin destination after a successful exchange", async () => {
    mockClientWithExchange(null);
    const res = await GET(new Request(`${ORIGIN}/auth/callback?code=valid&next=/profile`));
    const location = new URL(res.headers.get("location")!);
    expect(location.origin).toBe(ORIGIN);
    expect(location.pathname).toBe("/profile");
  });

  it("redirects to '/' for an external absolute URL after a successful exchange", async () => {
    mockClientWithExchange(null);
    const res = await GET(
      new Request(`${ORIGIN}/auth/callback?code=valid&next=${encodeURIComponent("https://evil.com/steal")}`),
    );
    const location = new URL(res.headers.get("location")!);
    expect(location.origin).toBe(ORIGIN);
    expect(location.pathname).toBe("/");
  });

  it("redirects to '/' for a protocol-relative URL after a successful exchange", async () => {
    mockClientWithExchange(null);
    const res = await GET(
      new Request(`${ORIGIN}/auth/callback?code=valid&next=${encodeURIComponent("//evil.com/phish")}`),
    );
    const location = new URL(res.headers.get("location")!);
    expect(location.origin).toBe(ORIGIN);
    expect(location.pathname).toBe("/");
  });

  it("redirects to /login when the code exchange fails", async () => {
    mockClientWithExchange({ message: "invalid code" });
    const res = await GET(new Request(`${ORIGIN}/auth/callback?code=bad&next=/profile`));
    const location = new URL(res.headers.get("location")!);
    expect(location.pathname).toBe("/login");
  });

  it("redirects to /login when auth is not configured", async () => {
    vi.mocked(createSupabaseServerClient).mockResolvedValue(null as never);
    const res = await GET(new Request(`${ORIGIN}/auth/callback?code=valid&next=/profile`));
    const location = new URL(res.headers.get("location")!);
    expect(location.pathname).toBe("/login");
  });
});
