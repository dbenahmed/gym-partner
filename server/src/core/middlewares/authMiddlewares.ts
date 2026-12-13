import jwt from 'jsonwebtoken'

import { config } from "@/config/env.js"
import { NextFunction, Request, Response } from 'express';
import { JwtCustomPayloadInterface } from "@/core/types/auth.types.js";


export const getAccessToken = async (req: Request, res: Response) => {
    // Try cookie (web)
    const cookieToken = req.cookies?.access_token;

    // Try Authorization header (mobile)
    const authHeader = req.headers?.authorization;
    const bearerToken = authHeader?.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : null;

    return cookieToken || bearerToken || null;
}

const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    try {
        // get the token from the request
        const token = await getAccessToken(req, res);
        if (!token) {
            return res.status(401).json({ message: 'No token provided or invalid format' });
        }
        // Verify the token using your secret key
        const decoded = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] }) as JwtCustomPayloadInterface;
        // verify userId is a valid positive integer inside the decoded access token
        const userId = Number(decoded.id);
        if (!Number.isInteger(userId) || userId <= 0) {
            res.status(401).json({ success: false, message: "Access token outdated or invalid. Please log in again." })
            return;
        }
        req.user = userId;
        req.userData = {
            id: userId,
            username: decoded.username,
            avatar: decoded.avatar,
            email: decoded.email,
            firstname: decoded.firstname,
            lastname: decoded.lastname
        };
        req.token = token;
        next();
    } catch (error: any) {
        if (error instanceof jwt.JsonWebTokenError) {
            if (error.name === 'TokenExpiredError') {
                return res.status(401).json({ message: 'Token has expired' });
            }
            return res.status(401).json({ message: 'Invalid token' });
        } else {
            return res.status(500).json({ message: 'Authentication failed', error: error.message });
        }
    }
}

export default authMiddleware;
