import { afterEach, describe, expect, it, vi } from "vitest";
import { applicationOrigins, isApplicationOrigin } from "../src/server/app-origins";
import { env, resetEnv } from "../src/server/env";
import { requireMutationOrigin } from "../src/server/principal";
import { isApplicationHost, portalOriginAllowed } from "../src/server/portal-domains";
import { proxy } from "../src/proxy";
import { NextRequest } from "next/server";
const withAliases = (aliases: string) => {
  vi.stubEnv("APP_URL", "https://review.example.test");
  vi.stubEnv("APP_URL_ALIASES", aliases);
  resetEnv();
};
afterEach(() => {
  vi.unstubAllEnvs();
  resetEnv();
});
describe("further addresses of the application", () => {
  it("are none by default", () => {
    vi.stubEnv("APP_URL_ALIASES", "");
    resetEnv();
    expect(env().APP_URL_ALIASES).toEqual([]);
    expect(applicationOrigins()).toEqual([new URL(env().APP_URL).origin]);
  });
  it("are read as a comma-separated list of origins next to APP_URL", () => {
    withAliases(
      " https://test.example.test/ , https://review.example.test,https://other.example.test:8443/x",
    );
    expect(applicationOrigins()).toEqual([
      "https://review.example.test",
      "https://test.example.test",
      "https://other.example.test:8443",
    ]);
    expect(isApplicationOrigin("https://test.example.test")).toBe(true);
    expect(isApplicationOrigin("http://test.example.test")).toBe(false);
    expect(isApplicationOrigin("https://evil.example.test")).toBe(false);
    expect(isApplicationOrigin(null)).toBe(false);
  });
  it("refuse a value that is no web address", () => {
    withAliases("ftp://test.example.test");
    expect(() => env()).toThrow();
    withAliases("not a url");
    expect(() => env()).toThrow();
  });
  it("count as the application for hosts, changes from the browser and the customer page", async () => {
    withAliases("https://test.example.test");
    expect(isApplicationHost("test.example.test")).toBe(true);
    expect(isApplicationHost("TEST.example.test")).toBe(true);
    expect(isApplicationHost("review.example.test")).toBe(true);
    expect(isApplicationHost("other.example.test")).toBe(false);
    expect(
      isApplicationHost("x.example.test", ["https://a.example.test", "https://x.example.test"]),
    ).toBe(true);
    expect(await portalOriginAllowed("https://test.example.test")).toBe(true);
    expect(() => {
      requireMutationOrigin(
        new Request("https://test.example.test/api/v1/projects", {
          headers: { origin: "https://test.example.test" },
        }),
      );
    }).not.toThrow();
    expect(() => {
      requireMutationOrigin(
        new Request("https://test.example.test/api/v1/projects", {
          headers: { origin: "https://evil.example.test" },
        }),
      );
    }).toThrow("forbidden");
  });
  it("are passed by the proxy without a lookup of customer page names", async () => {
    withAliases("https://test.example.test");
    const answer = await proxy(
      new NextRequest("https://test.example.test/login", {
        headers: { host: "test.example.test" },
      }),
    );
    expect(answer.headers.get("x-middleware-next")).toBe("1");
  });
});
