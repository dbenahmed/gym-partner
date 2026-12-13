import { Router } from 'express';
import { z } from 'zod';
import authMiddleware from '@/core/middlewares/authMiddlewares.js';
import validate, { positiveInt, positiveIntParam, validDateString } from '@/core/middlewares/validate.middleware.js';
const router: Router = Router();
import { getUserFoodsByDate, logUserFoodForDate, updateUserLoggedFood, deleteUserLoggedFood } from '@/modules/food-tracking/controllers/food-tracking.controller.js';

const getMealsQuerySchema = z.object({
    date: validDateString,
});

const logFoodBodySchema = z.object({
    date: validDateString,
    foodId: positiveInt,
    description: z.string().max(500).optional().nullable(),
    servingSize: z.coerce.number().int().min(0, 'servingSize must be a non-negative integer'),
});

const mealIdParamSchema = z.object({
    mealId: positiveIntParam,
});

const updateFoodBodySchema = z.object({
    servingsizeG: z.coerce.number().int().min(0, 'servingsizeG must be a non-negative integer'),
});

// Get a list of meals logged for today
router.get('/meals', authMiddleware, validate({ query: getMealsQuerySchema }), getUserFoodsByDate);

// Add a new meal to today's log
router.post('/meals', authMiddleware, validate({ body: logFoodBodySchema }), logUserFoodForDate);

// Update an existing meal in today's log
router.put('/meals/:mealId', authMiddleware, validate({ params: mealIdParamSchema, body: updateFoodBodySchema }), updateUserLoggedFood);

// Delete a meal from today's log
router.delete('/meals/:mealId', authMiddleware, validate({ params: mealIdParamSchema }), deleteUserLoggedFood);

export default router;
