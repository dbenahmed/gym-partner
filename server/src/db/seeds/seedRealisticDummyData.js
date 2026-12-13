import db, { pool } from "@/db/index.js";
import * as schema from "@/db/schemas/schema.js";
import fs from 'fs/promises';

const exercisesData = JSON.parse(await fs.readFile(new URL('./data/exercises.json', import.meta.url)));
const rawFoodsData = JSON.parse(await fs.readFile(new URL('./data/foods.json', import.meta.url)));
const foodsData = rawFoodsData.map((food) => ({
    ...food,
    creationdate: food.creationdate ? new Date(food.creationdate) : new Date(),
    updationdate: food.updationdate ? new Date(food.updationdate) : new Date(),
}));

const main = async () => {
    console.log("start");
    try {
        await db.transaction(async (tx) => {
            // Seed exercises table
            const insertedExercises = await tx.insert(schema.exercises).values(exercisesData).returning();

            // Seed foods table
            const insertedFoods = await tx.insert(schema.foods).values(foodsData).returning();

            console.log(`Inserted ${insertedExercises.length} exercises`);
            console.log(`Inserted ${insertedFoods.length} foods`);

            console.log("Seeding finished");
        });
    } finally {
        await pool.end();
    }
}
await main()

