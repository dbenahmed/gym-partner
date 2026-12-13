import { ilike, or, and, eq } from "drizzle-orm";
import db from "@/db/index.js";
import { foods } from "@/db/schemas/schema.js";

export const findAllAvailableFoods = async (name: string, userId: number) => {
    return db.query.foods.findMany({
        where: and(
            ilike(foods.foodname, `%${name}%`),
            or(
                and(eq(foods.custom, false), eq(foods.status, 'verified')),
                eq(foods.createdBy, userId)
            )
        )
    });
};

export const findFoodDetailsById = async (mealId: number, userId: number) => {
    return db.query.foods.findFirst({
        where: and(
            eq(foods.id, mealId),
            or(
                and(eq(foods.custom, false), eq(foods.status, 'verified')),
                eq(foods.createdBy, userId)
            )
        )
    });
};
