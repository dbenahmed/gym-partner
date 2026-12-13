import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { registerUser, loginUser, getUserProfile, updateUserProfile, logoutUser, checkAuth } from '@/modules/auth/controllers/auth.controller.js';
import authMiddleware from '@/core/middlewares/authMiddlewares.js';

const router: Router = Router();

const authRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { success: false, message: 'Too many authentication attempts, please try again later.' },
});

// Registration
router.route('/auth/register').post(authRateLimiter, registerUser);

// Login
router.route('/auth/login').post(authRateLimiter, loginUser);

// Get the authenticated user's profile data
router.get('/auth/me', authMiddleware, getUserProfile);

// Update the authenticated user's profile
router.put('/auth/me', authMiddleware, updateUserProfile);

// Log out the user
router.post('/auth/logout', authMiddleware, logoutUser);

// Check the authentication
router.get('/auth/check', authMiddleware, checkAuth);

export default router;
