import "@testing-library/jest-dom/vitest"
import { act, cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ModuleSidebar } from "@/components/study/ModuleSidebar"

const { course } = vi.hoisted(() => ({
  course: { conceptCount: 0, exams: [], modules: [] },
}))
vi.mock("@/lib/generated/course-index.json", () => ({ default: course }))
vi.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "dark", setTheme: () => {} }),
}))

afterEach(cleanup)

describe("ModuleSidebar", () => {
  it("offers a theme button instead of an English keyboard hint", async () => {
    await act(async () => {
      render(<ModuleSidebar />)
    })
    expect(
      screen.getByRole("button", { name: "Mode clair" })
    ).toBeInTheDocument()
    expect(screen.queryByText(/toggle theme/)).not.toBeInTheDocument()
  })
})
