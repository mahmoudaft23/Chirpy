import { describe, it, expect } from "vitest";
import { makeJWT, validateJWT } from "./auth";
import { getBearerToken } from "./auth";
describe("JWT", () => {
    it("should create and validate a JWT", () => {
        const secret = "supersecret";
        const userID = "user-123";
        const token = makeJWT(userID, 60, secret);
        const result = validateJWT(token, secret);
        expect(result).toBe(userID);
    });
    it("should reject expired tokens", async () => {
        const secret = "supersecret";
        const userID = "user-123";
        const token = makeJWT(userID, 0, secret);
        await new Promise((r) => setTimeout(r, 1100));
        expect(() => validateJWT(token, secret)).toThrow();
    });
    it("should reject tokens signed with the wrong secret", () => {
        const token = makeJWT("user-123", 60, "right-secret");
        expect(() => validateJWT(token, "wrong-secret")).toThrow();
    });
});
it("should extract bearer token", () => {
    const req = {
        get: (key) => (key === "Authorization" ? "Bearer abc123" : undefined),
    };
    expect(getBearerToken(req)).toBe("abc123");
});
it("should throw if missing auth header", () => {
    const req = { get: () => undefined };
    expect(() => getBearerToken(req)).toThrow();
});
