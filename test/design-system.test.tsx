import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Splash } from "@/components/ui/splash";
import { Tabs } from "@/components/ui/tabs";
import { PostCard, type PostCardData } from "@/components/ui/post-card";
import { GroupBuyCard, type GroupBuyData } from "@/components/ui/group-buy-card";
import { FlashDealCard, type FlashDealData } from "@/components/ui/flash-deal-card";
import { BrandCarousel } from "@/components/ui/brand-carousel";

describe("Splash", () => {
  it("renders the qnex360 wordmark and two animated dots", () => {
    const { container } = render(<Splash />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText("qnex360")).toBeInTheDocument();
    expect(container.querySelectorAll(".splash-dot")).toHaveLength(2);
  });
});

describe("Tabs", () => {
  it("renders all items and marks the active one", () => {
    render(
      <Tabs
        items={[{ id: "a", label: "Tab A" }, { id: "b", label: "Tab B" }]}
        active="a"
        onChange={() => {}}
      />,
    );
    const tabA = screen.getByRole("tab", { name: "Tab A" });
    const tabB = screen.getByRole("tab", { name: "Tab B" });
    expect(tabA).toHaveAttribute("aria-selected", "true");
    expect(tabB).toHaveAttribute("aria-selected", "false");
  });

  it("calls onChange when a tab is clicked", () => {
    const onChange = vi.fn();
    render(
      <Tabs
        items={[{ id: "a", label: "Tab A" }, { id: "b", label: "Tab B" }]}
        active="a"
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("tab", { name: "Tab B" }));
    expect(onChange).toHaveBeenCalledWith("b");
  });
});

const post: PostCardData = {
  id: "post-1",
  brandName: "Trendify Fashion",
  timeAgo: "2h ago",
  caption: "New collection just landed",
  images: [{ url: "", alt: "Product" }],
  likes: 128,
  views: 24,
};

describe("PostCard", () => {
  it("renders real post data and toggles like", () => {
    render(<PostCard post={post} />);
    expect(screen.getByText("Trendify Fashion")).toBeInTheDocument();
    expect(screen.getByText("New collection just landed")).toBeInTheDocument();
    const likeBtn = screen.getByRole("button", { name: /like post/i });
    expect(likeBtn).toHaveTextContent("128");
    fireEvent.click(likeBtn);
    expect(likeBtn).toHaveTextContent("129");
  });
});

const group: GroupBuyData = {
  id: "g-1",
  title: "NutriBullet Blender",
  price_tzs: 75_000,
  groupPrice_tzs: 55_000,
  joined: 32,
  target: 100,
  status: "filling",
};

describe("GroupBuyCard", () => {
  it("renders progress and prices", () => {
    render(<GroupBuyCard group={group} />);
    expect(screen.getByText("NutriBullet Blender")).toBeInTheDocument();
    expect(screen.getByText(/TZS 75,000/)).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "32");
    expect(screen.getByText("68 left")).toBeInTheDocument();
  });

  it("disables join when already joined", () => {
    render(<GroupBuyCard group={group} joined={true} />);
    expect(screen.getByRole("button", { name: "Joined" })).toBeDisabled();
  });
});

const deal: FlashDealData = {
  id: "d-1",
  title: "Smart Watch",
  price_tzs: 35_000,
  oldPrice_tzs: 50_000,
  discountPct: 30,
};

describe("FlashDealCard", () => {
  it("renders discount badge and prices", () => {
    render(<FlashDealCard deal={deal} />);
    expect(screen.getByText("-30%")).toBeInTheDocument();
    expect(screen.getByText("Smart Watch")).toBeInTheDocument();
    expect(screen.getByText(/TZS 35,000/)).toBeInTheDocument();
  });
});

describe("BrandCarousel", () => {
  it("renders an honest empty state when no brands exist", () => {
    render(<BrandCarousel />);
    expect(screen.getByText("No brands yet")).toBeInTheDocument();
  });

  it("renders brand tiles when brands exist", () => {
    render(<BrandCarousel brands={[{ id: "b1", name: "Brand One" }, { id: "b2", name: "Brand Two" }]} />);
    expect(screen.getByText("Brand One")).toBeInTheDocument();
    expect(screen.getByText("Brand Two")).toBeInTheDocument();
  });
});
