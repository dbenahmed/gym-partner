import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { registerUser, loginUser, getUserProfile, updateUserProfile, logoutUser, checkAuth } from '@/modules/auth/controllers/auth.controller.js';
import authMiddleware from '@/core/middlewares/authMiddlewares.js';
import validate from '@/core/middlewares/validate.middleware.js';

const router: Router = Router();

const authRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { success: false, message: 'Too many authentication attempts, please try again later.' },
});

const registerSchema = z.object({
    username: z.string().trim().min(3, 'Username must be at least 3 characters').max(50, 'Username must be at most 50 characters'),
    password: z.string().min(6, 'Password must be at least 6 characters').max(128, 'Password must be at most 128 characters'),
    firstname: z.string().trim().min(1, 'First name is required').max(50),
    lastname: z.string().trim().min(1, 'Last name is required').max(50),
});

const loginSchema = z.object({
    username: z.string().trim().min(1, 'Username is required').max(50),
    password: z.string().min(1, 'Password is required').max(128),
});

const updateProfileSchema = z
    .object({
        username: z.string().trim().min(3).max(50).optional(),
        avatar: z.string().trim().max(500).optional(),
        email: z.string().trim().email('Invalid email address').max(255).optional(),
        firstname: z.string().trim().min(1).max(50).optional(),
        lastname: z.string().trim().min(1).max(50).optional(),
    })
    .refine((data) => Object.values(data).some((v) => v !== undefined), {
        message: 'At least one field is required to update',
    });

// Registration
router.route('/auth/register').post(authRateLimiter, validate({ body: registerSchema }), registerUser);

// Login
router.route('/auth/login').post(authRateLimiter, validate({ body: loginSchema }), loginUser);

// Get the authenticated user's profile data
router.get('/auth/me', authMiddleware, getUserProfile);

// Update the authenticated user's profile
router.put('/auth/me', authMiddleware, validate({ body: updateProfileSchema }), updateUserProfile);

// Log out the user
router.post('/auth/logout', authMiddleware, logoutUser);

// Check the authentication
router.get('/auth/check', authMiddleware, checkAuth);

export default router;
