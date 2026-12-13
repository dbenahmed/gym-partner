import dotenv from "dotenv";
import type { StringValue } from "ms";


interface EnvConfig {
    port: number;
    databaseUrl: string;
    bcryptSaltRounds: number;
    jwtSecret: string;
    jwtExpiresIn: StringValue;
    allowedOrigins: string[];
    secure: boolean;
    isDevelopment: boolean;
    isProduction: boolean;
    saltRounds: number;
    nodeEnv: "development" | "production" | "test" | "staging" | "local";
}


export const loadEnvironment = (): Readonly<EnvConfig> => {
    const nodeEnv = (process.env.NODE_ENV || "development") as EnvConfig["nodeEnv"];
    if (nodeEnv !== "production") {
        dotenv.config({
            path: `.env.${nodeEnv}`,
        });
    }

    if (!process.env.DATABASE_URL) {
        throw new Error("Missing DATABASE_URL");
    }
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
        throw new Error("JWT_SECRET must be set and >= 32 chars");
    }

    const allowedOrigins = Object.freeze(
        (process.env.ALLOWED_ORIGINS || "http://localhost:8081")
            .split(",")
            .map((origin) => origin.trim())
            .filter((origin) => origin.length > 0 && origin !== "*")
    ) as unknown as string[];

    const parsedSaltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || "12", 10);
    const bcryptSaltRounds = Number.isInteger(parsedSaltRounds) && parsedSaltRounds >= 12 ? parsedSaltRounds : 12;

    return Object.freeze({
        port: parseInt(process.env.PORT || "3000"),
        databaseUrl: process.env.DATABASE_URL,
        bcryptSaltRounds,
        jwtSecret: process.env.JWT_SECRET,
        jwtExpiresIn: process.env.JWT_EXPIRES_IN as StringValue || "7d",
        allowedOrigins,
        secure: process.env.SECURE === "true",
        isDevelopment: nodeEnv === "development",
        isProduction: nodeEnv === "production",
        saltRounds: bcryptSaltRounds,
        nodeEnv,
    });
};

export const config = loadEnvironment();

export default config;
