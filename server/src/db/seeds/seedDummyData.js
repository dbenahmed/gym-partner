import bcrypt from "bcrypt";
import db, { pool } from "@/db/index.js";
import * as schema from "@/db/schemas/schema.js";
import { config } from "@/config/env.js"


const main = async () => {
    try {
        await db.transaction(async (tx) => {
            const now = new Date();
            // filling the exercises db
            const exercisesMock = Array.from({ length: 10 }, (_, index) => ({
                name: `Exercise ${index + 1}`,
                force: index % 2 === 0 ? 'push' : 'pull', // Alternating between 'push' and 'pull'
                level: index % 3 === 0 ? 'beginner' : index % 3 === 1 ? 'intermediate' : 'expert', // Cycling through levels
                mechanic: index % 2 === 0 ? 'compound' : 'isolation', // Alternating between compound and isolation
                equipment: index % 3 === 0 ? 'dumbbell' : index % 3 === 1 ? 'kettlebells' : 'body only', // Alternating equipment
                primarymuscles: ['chest', 'shoulders'], // Example muscles
                secondarymuscles: ['triceps', 'back'], // Example secondary muscles
                instructions: ['Step 1: Do this', 'Step 2: Do that'], // Example instructions
                category: index % 2 === 0 ? 'strength' : 'cardio', // Alternating categories
                images: [`https://via.placeholder.com/150?text=Exercise${index + 1}`], // Placeholder image
                creationdate: now,
                updationdate: now,
            }));
            const insertedExercises = await tx.insert(schema.exercises).values(exercisesMock).returning();

            // filling the users
            const usersMock = await Promise.all(Array.from({ length: 10 }, async (_, index) => {
                const password = await bcrypt.hash(`password${index + 1}`, config.bcryptSaltRounds);
                return ({
                    username: `user${index + 1}`,
                    password, // Mock password (store hashed in production)
                    salt: `salt${index + 1}`,
                    refreshtoken: `refreshtoken${index + 1}`,
                    avatar: `https://randomuser.me/api/portraits/men/${index + 1}.jpg`, // Random avatar
                    email: `user${index + 1}@example.com`, // Mock email
                    firstname: `First${index + 1}`,
                    lastname: `Last${index + 1}`,
                });
            }));
            const insertedUsers = await tx.insert(schema.users).values(usersMock).returning();
            // filling the food db
            const getRandomInt = (max) => {
                return Math.floor(Math.random() * max);
            }
            const foodMock = Array.from({ length: 10 }, (_, index) => {
                const userId = index % 2 === 0 ? insertedUsers[index % insertedUsers.length]?.id : null; // Random user from the array
                const statuspossible = ["refused", "pending", "verified"];
                const status = statuspossible[index % 3];
                return {
                    foodname: `Food Item ${index + 1}`,
                    description: `This is a description for food item ${index + 1}`,
                    calories: 100 + index * 10,
                    proteinper100g: 5 + index,
                    carbohydratesper100g: 20 + index * 2,
                    fatper100g: 3 + index,
                    saturatedfatper100g: 1 + index,
                    transfat: index,
                    fiber: 1 + index,
                    sugar: 5 + index * 2,
                    sodium: 50 + index * 5,
                    cholesterol: 30 + index,
                    brand: `Brand ${index + 1}`,
                    custom: index % 2 === 0,
                    createdBy: userId,
                    creationdate: now,
                    updationdate: now,
                    likes: getRandomInt(10),
                    dislikes: getRandomInt(10),
                    status
                };
            });
            const insertedFood = await tx.insert(schema.foods).values(foodMock).returning();
            // creating the collections
            const collectionsMock = Array.from({ length: 10 }, (_, index) => {
                const userId = insertedUsers[index % insertedUsers.length]?.id;
                return {
                    userId: userId,
                    title: `Collection Title ${index + 1}`,
                    description: `This is a description for collection ${index + 1}`,
                    creationdate: now,
                    updationdate: now,
                };
            });
            const insertedCollections = await tx.insert(schema.collections).values(collectionsMock).returning();

            // creating the plans
            const plansMock = Array.from({ length: 10 }, (_, index) => {
                const collectionId = insertedCollections[index % insertedCollections.length]?.id;
                return {
                    collectionId: collectionId,
                    title: `Plan Title ${index + 1}`,
                    creationdate: now,
                    updationdate: now,
                };
            });
            const insertedPlans = await tx.insert(schema.plans).values(plansMock).returning();

            // creating exercises for each plan from the exercises db
            const plansExercisesMock = Array.from({ length: 10 }, (_, index) => {
                const planId = insertedPlans[index % insertedPlans.length]?.id;
                const exerciseId = insertedExercises[index % insertedExercises.length]?.id;
                return {
                    planId: planId,
                    exerciseId: exerciseId,
                    order: index + 1,
                    creationdate: now,
                    updationdate: now,
                };
            });
            await tx.insert(schema.plansExercises).values(plansExercisesMock).returning();

            // inserting sessions from plans
            const sessionsMock = Array.from({ length: 10 }, (_, index) => {
                const userId = insertedUsers[index % insertedUsers.length]?.id;
                return {
                    planId: null,
                    name: `Session ${index + 1}`,
                    starttime: now,
                    endtime: new Date(now.getTime() + 60 * 60 * 1000), // 1 hour later
                    note: `This is a note for session ${index + 1}`,
                    rating: Math.floor(Math.random() * 6), // Random rating between 0 and 5
                    createdBy: userId,
                };
            });
            const insertedSessions = await tx.insert(schema.sessions).values(sessionsMock).returning();

            // insert sessions_exercises
            const setsOfSessionsExercisesMock = Array.from({ length: 10 }, (_, index) => {
                const sessionId = insertedSessions[index % insertedSessions.length]?.id;
                const exerciseId = insertedExercises[index % insertedExercises.length]?.id;

                return {
                    sessionId,
                    exerciseId,
                    order: index + 1,
                    weight: [10 + index % 5, 12 + index % 3, 8 + index % 4],
                    unit: ["kg", "kg", "lbs"],
                    reps: [10 + index % 5, 12 + index % 3, 8 + index % 4],
                    creationdate: now,
                };
            });
            await tx.insert(schema.setsOfSessionsExercises).values(setsOfSessionsExercisesMock).returning();

            const foodsLogsMock = Array.from({ length: 10 }, (_, index) => {
                const userId = insertedUsers[index % insertedUsers.length]?.id;
                const foodId = insertedFood[index % insertedFood.length]?.id;
                const date = now.toISOString().split('T')[0];
                return {
                    foodId,
                    userId,
                    date: date,
                    creationdate: now,
                    updateddate: now,
                    description: `Food log ${index + 1}`,
                    servingsizeG: 100 + index * 50,
                };
            });
            await tx.insert(schema.foodsLogs).values(foodsLogsMock).returning();

            const weightsLogsMock = Array.from({ length: 10 }, (_, index) => {
                const userId = insertedUsers[index % insertedUsers.length]?.id;
                return {
                    userId,
                    weight: 50 + index * 5,
                    creationdate: now,
                    updationdate: now,
                    unit: index % 2 === 0 ? "kg" : "lbs",
                };
            });
            await tx.insert(schema.weightsLogs).values(weightsLogsMock).returning();
            console.log("seeding finished");
        });
    } finally {
        await pool.end();
    }
}
await main()

