import "@testing-library/jest-dom/vitest"
import { act, cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { CommandPalette } from "@/components/chrome/CommandPalette"

const { course } = vi.hoisted(() => ({
  course: { conceptCount: 0, exams: [], modules: [] },
}))
vi.mock("@/lib/generated/course-index.json", () => ({ default: course }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }))
vi.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "dark", setTheme: () => {} }),
}))

async function renderOn(platform: string) {
  Object.defineProperty(navigator, "platform", {
    value: platform,
    configurable: true,
  })
  await act(async () => {
    render(<CommandPalette />)
  })
  return screen.getByRole("button", { name: "Ouvrir la palette de commandes" })
}

afterEach(cleanup)

describe("CommandPalette", () => {
  it("shows the Ctrl shortcut outside a Mac", async () => {
    expect(await renderOn("Win32")).toHaveTextContent("Ctrl K")
  })

  it("shows the ⌘ shortcut on a Mac", async () => {
    const button = await renderOn("MacIntel")
    expect(button).not.toHaveTextContent("Ctrl")
    expect(button).toHaveTextContent("K")
  })

  it("is hidden on phones, where the menu replaces it", async () => {
    expect(await renderOn("Linux x86_64")).toHaveClass(
      "hidden",
      "md:inline-flex"
    )
  })
})
