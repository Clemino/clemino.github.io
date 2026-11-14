import "@testing-library/jest-dom/vitest"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ThemeToggle } from "@/components/chrome/ThemeToggle"

const theme = vi.hoisted(() => ({ resolvedTheme: "dark", setTheme: vi.fn() }))
vi.mock("next-themes", () => ({ useTheme: () => theme }))

async function renderToggle(resolvedTheme: string, withLabel?: boolean) {
  theme.resolvedTheme = resolvedTheme
  await act(async () => {
    render(<ThemeToggle withLabel={withLabel} />)
  })
}

afterEach(() => {
  cleanup()
  theme.setTheme.mockClear()
})

describe("ThemeToggle", () => {
  it("names the light theme it switches to from the dark one", async () => {
    await renderToggle("dark", true)
    fireEvent.click(screen.getByRole("button", { name: "Mode clair" }))
    expect(theme.setTheme).toHaveBeenCalledWith("light")
  })

  it("names the dark theme it switches to from the light one", async () => {
    await renderToggle("light", true)
    fireEvent.click(screen.getByRole("button", { name: "Mode sombre" }))
    expect(theme.setTheme).toHaveBeenCalledWith("dark")
  })

  it("stays an icon button without the label", async () => {
    await renderToggle("dark")
    const button = screen.getByRole("button", { name: "Passer en mode clair" })
    expect(button).toHaveTextContent("")
  })
})
