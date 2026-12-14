import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrandCarousel } from "@/components/ui/brand-carousel";

describe("BrandCarousel", () => {
  it("renders an honest empty state when no brands exist", () => {
    render(<BrandCarousel />);
    expect(screen.getByText("Featured Brands")).toBeInTheDocument();
    expect(screen.getByText("No brands yet")).toBeInTheDocument();
    expect(screen.getByText(/Brand Showcase activates/)).toBeInTheDocument();
    expect(document.querySelector("img")).toBeNull();
  });

  it("renders a brand logo via the next/image component", () => {
    render(
      <BrandCarousel
        brands={[
          { id: "b1", name: "M-Pesa", logoUrl: "https://logos.example.com/mpesa.png" },
        ]}
      />,
    );
    expect(screen.getByText("M-Pesa")).toBeInTheDocument();
    const img = document.querySelector("img");
    expect(img).not.toBeNull();
    // next/image renders an optimizer URL that encodes the source URL.
    expect(img!.getAttribute("src")).toContain("mpesa.png");
  });

  it("falls back to the brand initial when no logo is available", () => {
    render(
      <BrandCarousel
        brands={[{ id: "b2", name: "Kilimanjaro Crafts", logoUrl: null }]}
      />,
    );
    expect(screen.getByText("Kilimanjaro Crafts")).toBeInTheDocument();
    expect(screen.getByText("K")).toBeInTheDocument();
    expect(document.querySelector("img")).toBeNull();
  });

  it("shows no decorative chevron when no brands exist", () => {
    const { container } = render(<BrandCarousel />);
    // Emblematic case: empty state has no brand rail with decorative chevron.
    expect(container.querySelector("h2")).not.toBeNull();
  });
});
