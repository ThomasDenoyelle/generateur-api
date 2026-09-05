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

