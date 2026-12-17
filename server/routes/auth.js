
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const User = require("../models/User");
const { authenticateUser } = require("../middleware/auth");

const router = express.Router();

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/"
};

// REGISTER
router.post(
    "/register",
    [
        body("fullName").trim().notEmpty(),
        body("email").trim().isEmail(),
        body("password").isLength({ min: 8 })
    ],
    async (req, res) => {
        try {
            const errors = validationResult(req);

            if (!errors.isEmpty()) {
                return res.status(400).json({
                    message: "Invalid registration information.",
                    errors: errors.array()
                });
            }

            const { fullName, email, password } = req.body;

            const existingUser = await User.findOne({
                email: email.toLowerCase()
            });

            if (existingUser) {
                return res.status(409).json({
                    message: "An account with this email already exists."
                });
            }

            const hashedPassword = await bcrypt.hash(password, 12);

            const user = await User.create({
                fullName,
                email,
                password: hashedPassword,
                role: "customer"
            });

            const token = jwt.sign(
                {
                    userId: user._id,
                    role: user.role
                },
                process.env.JWT_SECRET,
                { expiresIn: "7d" }
            );

            res.cookie("token", token, cookieOptions);

            res.status(201).json({
                message: "Account created successfully!",
                user: {
                    id: user._id,
                    fullName: user.fullName,
                    email: user.email,
                    role: user.role
                }
            });

        } catch (error) {
            if (error.code === 11000) {
                return res.status(409).json({
                    message: "An account with this email already exists."
                });
            }

            console.error(error);

            res.status(500).json({
                message: "Registration failed."
            });
        }
    }
);

// LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: "Incorrect email or password."
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Incorrect email or password."
            });
        }

        const token = jwt.sign(
            {
                userId: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.cookie("token", token, cookieOptions);

        res.json({
            message: "Login successful!",
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Login failed."
        });
    }
});

// GET CURRENT USER
router.get("/me", authenticateUser, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId)
            .select("fullName email role");

        if (!user) {
            return res.status(404).json({
                message: "User account not found."
            });
        }

        res.json({
            success: true,
            user
        });

    } catch (error) {
        console.error("Get current user error:", error);

        res.status(500).json({
            message: "Unable to retrieve account information."
        });
    }
});

// LOGOUT
router.post("/logout", (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    });

    res.json({
        message: "Logged out successfully."
    });
});

module.exports = router;
