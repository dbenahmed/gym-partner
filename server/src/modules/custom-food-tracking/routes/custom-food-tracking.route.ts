import { Router } from 'express';
import { z } from 'zod';
import authMiddleware from '@/core/middlewares/authMiddlewares.js';
import validate, { positiveIntParam } from '@/core/middlewares/validate.middleware.js';
import { createUserCustomFood, getAllUserCustomFoods, deleteUserCustomFood } from '@/modules/custom-food-tracking/controllers/custom-food-tracking.controller.js';

const router: Router = Router();

const createCustomFoodSchema = z.object({
    foodname: z.string().trim().min(1, 'Food name is required').max(200),
    calories: z.coerce.number().min(0, 'Calories must be >= 0'),
    proteinper100g: z.coerce.number().min(0, 'Protein must be >= 0'),
    carbohydratesper100g: z.coerce.number().min(0, 'Carbohydrates must be >= 0'),
    fatper100g: z.coerce.number().min(0, 'Fat must be >= 0'),
});

const mealIdParamSchema = z.object({
    mealId: positiveIntParam,
});

// Create a new custom meal
router.post('/meals/custom', authMiddleware, validate({ body: createCustomFoodSchema }), createUserCustomFood);

// Get a list of all custom meals created by the user
router.get('/meals/custom', authMiddleware, getAllUserCustomFoods);

// Delete a custom meal
router.delete('/meals/custom/:mealId', authMiddleware, validate({ params: mealIdParamSchema }), deleteUserCustomFood);

export default router;
