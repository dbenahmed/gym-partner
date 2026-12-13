import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import { config } from "@/config/env.js";
import * as authRepo from "@/modules/auth/repositories/auth.repository.js";
import { BadRequestError, ConflictError, UnauthorizedError } from "@/core/errors/errors.js";
import { userData } from "@/modules/auth/repositories/auth.repository.js";
import { JwtCustomPayloadInterface } from "@/core/types/auth.types.js";


interface RegisterUserRequestInterface {
    username: string;
    password: string;
    firstname: string;
    lastname: string;
}

export const registerUserService = async ({ username, password, firstname, lastname }: RegisterUserRequestInterface) => {
    const existUser = await authRepo.getUserByUsername(username);
    if (existUser.length > 0) {
        throw new BadRequestError("the username already exists");
    }

    const hashedPassword = await bcrypt.hash(password, config.bcryptSaltRounds);

    await authRepo.createUser({
        username: username,
        password: hashedPassword,
        firstname: firstname,
        lastname: lastname,
        salt: "no salt currently"
    });
};


interface LoginUserServiceRequestInterface {
    username: string,
    password: string
}


const DUMMY_PASSWORD_HASH = "$2b$12$CwTycUXWue0Thq9StjUM0u1234567890123456789012345678901";

export const loginUserService = async ({ username, password }: LoginUserServiceRequestInterface) => {
    const existUser = await authRepo.getUserByUsername(username);
    const user = existUser[0];

    // Always run bcrypt.compare to prevent username enumeration via response timing
    const passwdCorrect = await bcrypt.compare(password, user ? user.password : DUMMY_PASSWORD_HASH);

    if (!user || !passwdCorrect) {
        throw new UnauthorizedError("Invalid username or password");
    }

    const jwtPayload: JwtCustomPayloadInterface = {
        id: user.id,
        username: user.username,
        avatar: user.avatar,
        email: user.email,
        firstname: user.firstname,
        lastname: user.lastname
    }
    const jwtOptions: SignOptions = {
        algorithm: "HS256",
        expiresIn: config.jwtExpiresIn || "1d"
    }

    const token = jwt.sign(
        jwtPayload,
        config.jwtSecret,
        jwtOptions
    );

    return { user, token };
};

export const getUserProfileService = async (userId: number) => {
    const foundUsers = await authRepo.getUserById(userId);
    if (foundUsers.length === 0) {
        throw new ConflictError("The access token has invalid userId!");
    }
    return foundUsers[0];
};


export const updateUserProfileService = async (userId: number, body: Partial<userData>) => {
    const newData: Partial<userData> = Object.fromEntries(
        Object.entries(body).filter((v) => v[1] !== null && v[1] !== undefined)
    );
    if (Object.keys(newData).length === 0) {
        throw new BadRequestError("No valid fields provided to update");
    }
    await authRepo.updateUser(userId, newData);
};
