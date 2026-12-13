import { Router } from 'express';
import { z } from 'zod';
import authMiddleware from '@/core/middlewares/authMiddlewares.js';
import validate, { positiveIntParam } from '@/core/middlewares/validate.middleware.js';
const router: Router = Router();
import { getAllFoodsByQueries, getFoodDetailsById } from '@/modules/food-database/controllers/food-database.controller.js';

const exploreMealsQuerySchema = z.object({
    name: z.string().max(200).optional(),
});

const mealIdParamSchema = z.object({
    mealId: positiveIntParam,
});

// Get a list of all available meals
router.get('/explore/meals', authMiddleware, validate({ query: exploreMealsQuerySchema }), getAllFoodsByQueries);

// Get detailed nutritional info for a specific meal
router.get('/explore/meals/:mealId', authMiddleware, validate({ params: mealIdParamSchema }), getFoodDetailsById);

export default router;
