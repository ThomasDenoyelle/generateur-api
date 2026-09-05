import { prisma } from "../lib/prisma.js";
import bcrypt from "bcryptjs";
import jsonwebtoken from "jsonwebtoken";

interface UserItems {
  id?: number;
  email: string;
  password: string;
}

function isValidEmail(email: UserItems["email"]): boolean {
  const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return regex.test(email);
}

async function isExistingUser(
  email: UserItems["email"],
): Promise<UserItems | null> {
  const existingUser = await prisma.user.findUnique({
    where: { email: email },
  });

  return existingUser;
}

export async function registerUser({
  email,
  password,
}: UserItems): Promise<{ email: string; id: number }> {
  if (!isValidEmail(email)) {
    throw new Error("Email invalide");
  }
  
  const existing = await isExistingUser(email);
  if (existing) {
    throw new Error("Email already exist");
  }

  try{
const hashedPassword = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      email: email,
      password: hashedPassword,
    },
  });

  return { email: user.email, id: user.id };
  } catch (e) {
    throw new Error("Error during the creation of the user");
  }
}
