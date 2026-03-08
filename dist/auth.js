import argon2 from "argon2";
import jwt from "jsonwebtoken";
import crypto from "crypto";
export async function hashPassword(password) {
    return argon2.hash(password);
}
export function makeRefreshToken() {
    return crypto.randomBytes(32).toString("hex");
}
export async function checkPasswordHash(password, hash) {
    return argon2.verify(hash, password);
}
export function makeJWT(userID, expiresIn, secret) {
    const iat = Math.floor(Date.now() / 1000);
    const payload = {
        iss: "chirpy",
        sub: userID,
        iat,
        exp: iat + expiresIn,
    };
    return jwt.sign(payload, secret);
}
export function validateJWT(tokenString, secret) {
    try {
        const decoded = jwt.verify(tokenString, secret);
        if (typeof decoded !== "object" || decoded === null) {
            throw new Error("Invalid token");
        }
        const payload = decoded;
        const sub = payload.sub;
        if (typeof sub !== "string" || sub.length === 0) {
            throw new Error("Invalid token");
        }
        return sub;
    }
    catch {
        throw new Error("Invalid token");
    }
}
export function getBearerToken(req) {
    const authHeader = req.get("Authorization");
    if (!authHeader) {
        throw new Error("Missing Authorization header");
    }
    const prefix = "Bearer ";
    if (!authHeader.startsWith(prefix)) {
        throw new Error("Invalid Authorization header");
    }
    const token = authHeader.slice(prefix.length).trim();
    if (!token) {
        throw new Error("Invalid Authorization header");
    }
    return token;
}
export function getAPIKey(req) {
    const authHeader = req.get("Authorization");
    if (!authHeader) {
        throw new Error("Missing Authorization header");
    }
    const prefix = "ApiKey ";
    if (!authHeader.startsWith(prefix)) {
        throw new Error("Invalid Authorization header");
    }
    const apiKey = authHeader.slice(prefix.length).trim();
    if (!apiKey) {
        throw new Error("Invalid Authorization header");
    }
    return apiKey;
}
