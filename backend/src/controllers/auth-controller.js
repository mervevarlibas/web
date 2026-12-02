import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user-model.js";

export async function register(req, res, next) {
    try {
        const { name, email, password } = req.body || {};

        if (!name || !email || !password) {
            return res.status(400).json({ error: { message: "name, email and password are required" } });
        }
        if (password.length < 6) {
            return res.status(400).json({ error: { message: "Password must be at least 6 characters" } });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const existing = await User.findOne({ email: normalizedEmail });
        if (existing) {
            return res.status(409).json({ error: { message: "Email already in use" } });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email: normalizedEmail, passwordHash });

        res.status(201).json(user);
    } catch (err) {
        next(err);
    }
}

export async function login(req, res, next) {
    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(401).json({ error: { message: "Invalid email or password" } });
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            return res.status(401).json({ error: { message: "Invalid email or password" } });
        }

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            return res.status(401).json({ error: { message: "Invalid email or password" } });
        }

        const token = jwt.sign({ sub: user._id.toString() },
            process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
        );

        res.json({ token, user });
    } catch (err) {
        next(err);
    }
}

export async function me(req, res, next) {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(401).json({ error: { message: "User not found" } });
        }
        res.json(user);
    } catch (err) {
        next(err);
    }
}