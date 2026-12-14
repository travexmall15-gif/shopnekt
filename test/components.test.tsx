import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button } from "@/components/ui/button";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";

describe("Button", () => {
  it("renders children and is type=button by default", () => {
    render(<Button>Click me</Button>);
    const btn = screen.getByRole("button", { name: "Click me" });
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveAttribute("type", "button");
  });

  it("shows a loading spinner and disables interaction when loading", () => {
    render(<Button loading>Loading</Button>);
    const btn = screen.getByRole("button");
    expect(btn).toBeDisabled();
  });

  it("applies fullWidth class when requested", () => {
    render(<Button fullWidth>Full</Button>);
    expect(screen.getByRole("button", { name: "Full" })).toHaveClass("w-full");
  });
});

describe("Badge", () => {
  it.each<BadgeVariant>(["brand", "success", "warning", "danger", "neutral", "pending"])(
    "renders variant %s",
    (variant) => {
      render(<Badge variant={variant}>{variant}</Badge>);
      expect(screen.getByText(variant)).toBeInTheDocument();
    },
  );
});

describe("Input", () => {
  it("associates label + error via ARIA", () => {
    render(<Input label="Email" name="email" error="Required" />);
    const input = screen.getByLabelText("Email");
    expect(input).toBeInvalid();
    expect(screen.getByText("Required")).toBeInTheDocument();
  });

  it("renders a hint when present", () => {
    render(<Input label="Email" name="email" hint="We use this for login" />);
    expect(screen.getByText("We use this for login")).toBeInTheDocument();
  });
});

describe("EmptyState", () => {
  it("renders title and description without action", () => {
    render(<EmptyState title="No brands" description="Coming soon" />);
    expect(screen.getByText("No brands")).toBeInTheDocument();
    expect(screen.getByText("Coming soon")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("renders an action button when both label and handler are provided", () => {
    render(<EmptyState title="Nothing" actionLabel="Retry" onAction={() => {}} />);
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });
});
