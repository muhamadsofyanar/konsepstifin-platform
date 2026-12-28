import { beforeEach, it, expect, vi } from "vitest";
import { findContacts } from "./find-contacts";
const stores = vi.hoisted(() => ({ actor: vi.fn(), portal: vi.fn() }));
vi.mock("@/lib/identity/server", () => ({ getAccountPrincipal: stores.actor }));
vi.mock("@/lib/network-store", () => ({ getPromoterPortal: stores.portal }));
const active = {
  userId: "session-user",
  roles: ["promoter"],
  active: true,
  sessionValid: true,
};
beforeEach(() => {
  vi.resetAllMocks();
  stores.actor.mockResolvedValue(active);
});
it("never queries the network for invalid page or unbounded input", async () => {
  for (const [term, page] of [
    ["a", 1],
    [" ".repeat(3), 1],
    ["x".repeat(101), 1],
    ["hello", 0],
    ["term", 1.5],
  ] as const)
    expect(await findContacts(term, page)).toBeNull();
  expect(stores.actor).not.toHaveBeenCalled();
  expect(stores.portal).not.toHaveBeenCalled();
});
it("checks the current session and role every time", async () => {
  for (const user of [
    null,
    { ...active, active: false },
    { ...active, sessionValid: false },
    { ...active, roles: ["branch_manager"] },
  ]) {
    stores.actor.mockResolvedValueOnce(user);
    expect(await findContacts("Siti", 1)).toBeNull();
  }
  expect(stores.portal).not.toHaveBeenCalled();
});
it("derives the owner from the session and leaves profile and counters on the server", async () => {
  stores.portal.mockResolvedValue({
    profile: { name: "Private" },
    leads: [{ name: "Ayu" }],
    total: 1,
    upcoming: 2,
  });
  expect(await findContacts(" Ayu ", 1)).toEqual({
    leads: [{ name: "Ayu" }],
    total: 1,
  });
  expect(stores.portal).toHaveBeenCalledWith(
    "session-user",
    "",
    1,
    false,
    "Ayu",
  );
});
