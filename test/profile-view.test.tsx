import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProfileView } from "@/components/profile/profile-view";

describe("ProfileView — signed out", () => {
  it("shows the signed-out CTA with sign-in and sign-up links", () => {
    render(<ProfileView user={null} />);
    expect(
      screen.getByRole("heading", { name: "Sign in to your account" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Your shop, in one place")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Create an account" })).toHaveAttribute("href", "/signup");
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login");
  });

  it("does not show authenticated-only sections", () => {
    render(<ProfileView user={null} />);
    expect(screen.queryByText("Messages")).not.toBeInTheDocument();
    expect(screen.queryByText("360 AI — Assistant")).not.toBeInTheDocument();
    expect(screen.queryByText("Edit Profile")).not.toBeInTheDocument();
    expect(screen.queryByText("Settings")).not.toBeInTheDocument();
    expect(screen.queryByText("Sign out")).not.toBeInTheDocument();
  });
});

describe("ProfileView — signed in", () => {
  const user = {
    email: "ada@example.com",
    user_metadata: { full_name: "Ada Lovelace" },
  };

  it("shows the user's display name, email and initials", () => {
    render(<ProfileView user={user} />);
    expect(screen.getByRole("heading", { name: "Ada Lovelace" })).toBeInTheDocument();
    expect(screen.getByText("ada@example.com")).toBeInTheDocument();
    expect(screen.getByText("AL")).toBeInTheDocument();
  });

  it("shows signed-in sections and no signed-out CTA", () => {
    render(<ProfileView user={user} />);
    expect(screen.getByText("Messages")).toBeInTheDocument();
    expect(screen.getByText("360 AI — Assistant")).toBeInTheDocument();
    expect(screen.getByText("Settings")).toBeInTheDocument();
    expect(screen.getByText("Seller Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Orders")).toBeInTheDocument();
    expect(screen.getByText("Preferred Shops")).toBeInTheDocument();
    expect(screen.queryByText("Sign in to your account")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Create an account" })).not.toBeInTheDocument();
  });

  it("renders the sign-out form slot when provided", () => {
    render(<ProfileView user={user} signOutForm={<button type="submit">Sign out</button>} />);
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
  });

  it("falls back to the email local-part when no display name is set", () => {
    render(<ProfileView user={{ email: "bob.smith@example.com", user_metadata: null }} />);
    expect(screen.getByRole("heading", { name: "bob.smith" })).toBeInTheDocument();
  });
});
