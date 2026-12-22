import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";
import { normalizePhone } from "../utils/phone.js";
import { hashPassword, comparePassword } from "../utils/password.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Only these fields are ever sent back to the frontend
const publicUserFields = {
  avatarUrl: true,
  id: true,
  name: true,
  email: true,
  phone: true,
  language: true,
  role: true,
  createdAt: true,
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, language } = req.body;
    if (req.body.acceptedTerms !== true || req.body.isAdult !== true) {
      return res.status(400).json({ message: "You must accept the terms and confirm you are 18 or older" });
    }
    const phoneClean = phone ? normalizePhone(phone) : null;
    if (phone && !phoneClean) {
      return res.status(400).json({ message: "Phone must start with +374 or 0, followed by 8 digits" });
    }

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }
    if (typeof email !== "string" || !EMAIL_PATTERN.test(email)) {
      return res.status(400).json({ message: "Email is not valid" });
    }
    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        phone: phoneClean,
        language: language || "en",
      },
      select: publicUserFields,
    });

    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    // Same message for "no such account" and "wrong password"
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const passwordOk = await comparePassword(password, user.passwordHash);
    if (!passwordOk) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (user.isBanned) {
      return res.status(403).json({ message: "This account has been banned" });
    }

    // The token holds only the user id and role, never the password
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        language: user.language,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

// Returns the user that requireAuth loaded from the token
export const getMe = (req, res) => {
  res.json({ user: req.user });
};

// Logged-in user: update name, phone or language
export const updateProfile = async (req, res, next) => {
  try {
    const data = {};

    if (req.body.name !== undefined) {
      const name = String(req.body.name).trim();
      if (!name) return res.status(400).json({ message: "Name cannot be empty" });
      data.name = name;

    }
    if (req.body.phone !== undefined) {
      const cleanPhone = req.body.phone ? normalizePhone(req.body.phone) : null;
      if (req.body.phone && !cleanPhone) {
        return res.status(400).json({ message: "Phone must start with +374 or 0, followed by 8 digits" });
      }
      data.phone = cleanPhone;
    }
    if (req.body.language !== undefined) {
      if (!["en", "hy", "ru"].includes(req.body.language)) {
        return res.status(400).json({ message: "Language must be en, hy or ru" });
      }
      data.language = req.body.language;
    }
    if (req.body.avatarUrl !== undefined) {
      data.avatarUrl = String(req.body.avatarUrl).trim() || null;
    }
    if (Object.keys(data).length === 0) {
      return res.status(400).json({ message: "Nothing to update" });
    }

    const user = await prisma.$transaction(async tx=>{
      if(data.name && data.name!==req.user.name){
        await tx.identityCheck.deleteMany({where:{userId:req.user.id}});
      }
      return tx.user.update({where:{id:req.user.id},data,select:publicUserFields});
    });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

// Logged-in: delete my own account after confirming the password
export const deleteAccount = async (req, res, next) => {
  try {
    const { password } = req.body;
    if (!password) {
      return res.status(400).json({ message: "Enter your password to confirm" });
    }

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (user.role === "SUPER_ADMIN") {
      return res.status(403).json({ message: "Super Admin accounts cannot be deleted" });
    }

    const ok = await comparePassword(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: "Wrong password" });
    }

    await prisma.user.delete({ where: { id: user.id } });
    res.json({ message: "Account deleted" });
  } catch (err) {
    next(err);
  }
};
