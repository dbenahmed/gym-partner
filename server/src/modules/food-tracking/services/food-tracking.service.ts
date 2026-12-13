import { findLoggedFoodsByDateAndUser, findFoodById, findAccessibleFoodById, insertFoodLog, findFoodLogById, updateFoodLog, deleteFoodLog } from '@/modules/food-tracking/repositories/food-tracking.repository.js';
import Errors from "@/core/errors/errors.js";

export const getUserFoodsByDateService = async (date: string, userId: number) => {
    const foundMeals = await findLoggedFoodsByDateAndUser(date, userId);
    const foundMealsWithFood = await Promise.all(foundMeals.map(async (meal) => {
        const food = await findFoodById(meal.foodId);
        return { ...meal, food };
    }));
    return foundMealsWithFood;
};

export const logUserFoodForDateService = async (date: string, foodId: number, userId: number, description: string | undefined | null, servingSize: number) => {
    const foundFood = await findAccessibleFoodById(foodId, userId);
    if (!foundFood) {
        throw new Errors.BadRequestError("Food Id is in valid ( food not found )");
    }

    const desc = description ?? "";
    const inserts = {
        date,
        foodId: foundFood.id,
        userId: userId,
        description: desc,
        servingsizeG: servingSize
    };

    const insertedFood = await insertFoodLog(inserts);
    return insertedFood;
};

export const updateUserLoggedFoodService = async (mealId: number, userId: number, servingsizeG: number) => {
    const updated = await updateFoodLog(mealId, userId, servingsizeG);
    if (updated.length === 0) {
        throw new Errors.NotFoundError("Meal log not found");
    }
};

export const deleteUserLoggedFoodService = async (mealId: number, userId: number) => {
    const foundFoodArray = await findFoodLogById(mealId);
    const foundFood = foundFoodArray[0];
    
    if (!foundFood) {
        throw new Errors.NotFoundError("unfound food");
    }

    if (foundFood.userId !== userId) {
        throw new Errors.UnauthorizedError("not authorized");
    }

    await deleteFoodLog(mealId);
};
