import { describe, expect, it } from "vitest";
import {
  emailSchema,
  passwordSchema,
  fullNameSchema,
  signInSchema,
  signUpSchema,
  fieldErrors,
} from "@/lib/validation";
import { z } from "zod";

describe("emailSchema", () => {
  it("accepts and lowercases a valid email", () => {
    expect(emailSchema.parse("  User@Example.COM  ")).toBe("user@example.com");
  });

  it("rejects blank and malformed emails", () => {
    expect(emailSchema.safeParse("").success).toBe(false);
    expect(emailSchema.safeParse("not-an-email").success).toBe(false);
    expect(emailSchema.safeParse("a@b").success).toBe(false);
  });
});

describe("passwordSchema", () => {
  it("accepts a strong password", () => {
    expect(passwordSchema.safeParse("abc12345").success).toBe(true);
  });

  it("rejects short passwords", () => {
    expect(passwordSchema.safeParse("a1b2c3").success).toBe(false);
  });

  it("rejects passwords without a number", () => {
    expect(passwordSchema.safeParse("abcdefgh").success).toBe(false);
  });

  it("rejects passwords without a letter", () => {
    expect(passwordSchema.safeParse("12345678").success).toBe(false);
  });
});

describe("fullNameSchema", () => {
  it("trims and accepts", () => {
    expect(fullNameSchema.parse("  Jane Doe  ")).toBe("Jane Doe");
  });

  it("rejects names under 2 characters", () => {
    expect(fullNameSchema.safeParse("J").success).toBe(false);
  });
});

describe("signInSchema", () => {
  it("requires a password", () => {
    expect(signInSchema.safeParse({ email: "a@b.co", password: "" }).success).toBe(false);
  });

  it("accepts a valid pair", () => {
    expect(signInSchema.safeParse({ email: "a@b.co", password: "x" }).success).toBe(true);
  });
});

describe("signUpSchema", () => {
  const valid = {
    fullName: "Jane Doe",
    email: "jane@example.com",
    password: "abcd1234",
    acceptTerms: true,
  };

  it("accepts a fully valid signup", () => {
    expect(signUpSchema.safeParse(valid).success).toBe(true);
  });

  it("requires explicit terms acceptance", () => {
    expect(signUpSchema.safeParse({ ...valid, acceptTerms: false }).success).toBe(false);
    expect(signUpSchema.safeParse({ ...valid, acceptTerms: "yes" }).success).toBe(false);
  });
});

describe("fieldErrors()", () => {
  it("flattens issues into field -> message", () => {
    const schema = z.object({ email: z.string().min(1, "Required"), name: z.string().min(2, "Too short") });
    const result = schema.safeParse({ email: "", name: "" });
    if (result.success) throw new Error("expected parse failure");
    const errs = fieldErrors(result.error);
    expect(errs.email).toBe("Required");
    expect(errs.name).toBe("Too short");
  });
});
