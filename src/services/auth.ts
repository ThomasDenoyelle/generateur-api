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

  try {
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

export async function loginUser({
  email: email,
  password: password,
}: UserItems): Promise<{ token: string }> {
  const user = await isExistingUser(email);

  if (!user) {
    throw new Error("No account existing with this email");
  }

  if (!(await bcrypt.compare(password, user.password))) {
    throw new Error("Invalid Password");
  }

  const token = jsonwebtoken.sign(
    { id: user.id },
    process.env.JWT_SECRET as string,
    {
      expiresIn: "24h",
    },
  );

  return { token };
}

export async function verifyToken(token: string) {
  try {
    const decoded = jsonwebtoken.verify(
      token,
      process.env.JWT_SECRET as string,
    ) as any;

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
    });

    if (!user) {
      throw new Error("User not found");
    }

    return { id: user.id, email: user.email };
  } catch (e) {
    throw new Error("Invalid or Expired JWT Token");
  }
}
