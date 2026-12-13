import { eq, and, or, desc } from "drizzle-orm";
import db from "@/db/index.js";
import { foods, foodsLogs } from "@/db/schemas/schema.js";

export const findLoggedFoodsByDateAndUser = async (date: string, userId: number) => {
    return db.query.foodsLogs.findMany({
        where: and(
            eq(foodsLogs.date, date),
            eq(foodsLogs.userId, userId)
        ),
        with: {
            foods: true,
        },
        orderBy: desc(foodsLogs.creationdate),
    });
};

export const findFoodById = async (foodId: number) => {
    return db.query.foods.findFirst({
        where: eq(foods.id, foodId)
    });
};

export const findAccessibleFoodById = async (foodId: number, userId: number) => {
    return db.query.foods.findFirst({
        where: and(
            eq(foods.id, foodId),
            or(
                and(eq(foods.custom, false), eq(foods.status, 'verified')),
                eq(foods.createdBy, userId)
            )
        )
    });
};

type InsertFoodLogParams = typeof foodsLogs.$inferInsert;

export const insertFoodLog = async (data: InsertFoodLogParams) => {
    return db.insert(foodsLogs).values(data).returning({
        id: foodsLogs.id,
        foodId: foodsLogs.foodId,
        servingsizeG: foodsLogs.servingsizeG,
        description: foodsLogs.description,
        date: foodsLogs.date,
        creationDate: foodsLogs.creationdate,
    });
};

export const findFoodLogById = async (mealId: number) => {
    return db.select().from(foodsLogs).where(eq(foodsLogs.id, mealId));
};

export const updateFoodLog = async (mealId: number, userId: number, servingsizeG: number) => {
    return db.update(foodsLogs).set({
        servingsizeG,
        updateddate: new Date(),
    }).where(and(eq(foodsLogs.id, mealId), eq(foodsLogs.userId, userId)))
      .returning({ id: foodsLogs.id });
};

export const deleteFoodLog = async (mealId: number) => {
    return db.delete(foodsLogs).where(eq(foodsLogs.id, mealId));
};
