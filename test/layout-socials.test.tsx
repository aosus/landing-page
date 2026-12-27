import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";

import Layout from "../src/components/layout/Layout";
import { CHAT_PLATFORMS, getSocialPlatforms } from "../src/lib/community-platforms";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/en",
}));

vi.mock("framer-motion", () => ({
  AnimatePresence: ({ children }: any) => <>{children}</>,
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
}));

describe("Layout community navigation", () => {
  it.each([
    ["ar", "معجم"],
    ["en", "Dictionary"],
  ] as const)("links to the dictionary in the %s navigation", (lang, name) => {
    render(<Layout lang={lang}>{() => <div>content</div>}</Layout>);
    expect(
      within(screen.getByRole("navigation")).getByRole("link", { name }),
    ).toHaveAttribute("href", "https://dictionary.aosus.org/");
  });

  it("renders chat and social platform groups in the footer", () => {
    const { container } = render(
      <Layout lang="en">{() => <div>content</div>}</Layout>,
    );
    const footer = container.querySelector("footer");
    const socialPlatforms = getSocialPlatforms("en");

    expect(footer).not.toBeNull();

    expect(within(footer as HTMLElement).getByText("Chat Rooms")).toBeInTheDocument();
    expect(within(footer as HTMLElement).getByText("Follow Us")).toBeInTheDocument();

    for (const platform of CHAT_PLATFORMS) {
      expect(
        within(footer as HTMLElement).getByRole("link", { name: platform.label }),
      ).toHaveAttribute("href", platform.href);
    }

    for (const platform of socialPlatforms) {
      expect(
        within(footer as HTMLElement).getByRole("link", { name: platform.label }),
      ).toHaveAttribute("href", platform.href);
    }
  });

  it("keeps the chat dropdown in the nav and opens it on click", async () => {
    render(<Layout lang="en">{() => <div>content</div>}</Layout>);

    fireEvent.click(screen.getAllByRole("button", { name: /chat/i })[0]);

    expect(screen.getByRole("menuitem", { name: "Matrix" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Discord" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Telegram" })).toBeInTheDocument();
  });
});
