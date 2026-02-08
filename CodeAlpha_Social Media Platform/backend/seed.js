import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";
import Post from "./models/Post.js";

dotenv.config();

const MONGO_URI = process.env.MONGODB_URI;

const seedUsers = [
  {
    username: "john_doe",
    email: "john@example.com",
    password: "password123",
    postsCount: 2
  },
  {
    username: "emma_watson",
    email: "emma@example.com",
    password: "password123",
    postsCount: 1
  },
  {
    username: "alex_dev",
    email: "alex@example.com",
    password: "password123",
    postsCount: 1
  }
];

const seedPosts = [
  {
    text: "First post on Instak 🚀",
    author: "john_doe",
    likes: ["emma_watson"],
    comments: [
      { username: "emma_watson", text: "Nice post!" }
    ]
  },
  {
    text: "Building a MERN social app 💻🔥",
    author: "john_doe",
    likes: ["alex_dev"],
    comments: []
  },
  {
    text: "Dark mode looks clean 🌙",
    author: "emma_watson",
    likes: ["john_doe", "alex_dev"],
    comments: [
      { username: "alex_dev", text: "Agree 100%" }
    ]
  },
  {
    text: "React + Node = ❤️",
    author: "alex_dev",
    likes: [],
    comments: []
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB connected");

    await User.deleteMany();
    await Post.deleteMany();

    await User.insertMany(seedUsers);
    await Post.insertMany(seedPosts);

    console.log("🌱 Database seeded successfully");
    process.exit();
  } catch (error) {
    console.error("❌ Seeding error:", error);
    process.exit(1);
  }
}

seedDatabase();