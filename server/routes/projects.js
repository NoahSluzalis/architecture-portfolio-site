
const express = require("express");
const mongoose = require("mongoose");

const Project = require("../models/Project");

const {
    authenticateUser,
    requireArchitect
} = require("../middleware/auth");

const router = express.Router();

// =========================================
// GET ALL PROJECTS
// Public access
// =========================================

router.get("/", async (req, res) => {
    try {
        const projects = await Project.find()
            .sort({ featured: -1, createdAt: -1 });

        res.json({
            success: true,
            projects
        });

    } catch (error) {
        console.error("Get projects error:", error);

        res.status(500).json({
            message: "Unable to retrieve projects."
        });
    }
});

// =========================================
// GET ONE PROJECT
// Public access
// =========================================

router.get("/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid project ID."
            });
        }

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                message: "Project not found."
            });
        }

        res.json({
            success: true,
            project
        });

    } catch (error) {
        console.error("Get project error:", error);

        res.status(500).json({
            message: "Unable to retrieve project."
        });
    }
});

// =========================================
// CREATE PROJECT
// Architect access only
// =========================================

router.post(
    "/",
    authenticateUser,
    requireArchitect,
    async (req, res) => {
        try {
            const {
                title,
                description,
                category,
                location,
                imageUrl,
                featured
            } = req.body;

            if (
                !title ||
                !description ||
                !category
            ) {
                return res.status(400).json({
                    message: "Title, description, and category are required."
                });
            }

            if (
                imageUrl &&
                !/^https?:\/\/\S+$/i.test(imageUrl)
            ) {
                return res.status(400).json({
                    message: "Please provide a valid HTTP or HTTPS image URL."
                });
            }

            const project = await Project.create({
                title,
                description,
                category,
                location,
                imageUrl,
                featured: featured === true
            });

            res.status(201).json({
                success: true,
                message: "Project created successfully.",
                project
            });

        } catch (error) {
            console.error("Create project error:", error);

            res.status(500).json({
                message: "Unable to create project."
            });
        }
    }
);

// =========================================
// UPDATE PROJECT
// Architect access only
// =========================================

router.put(
    "/:id",
    authenticateUser,
    requireArchitect,
    async (req, res) => {
        try {
            if (!mongoose.isValidObjectId(req.params.id)) {
                return res.status(400).json({
                    message: "Invalid project ID."
                });
            }

            const allowedFields = [
                "title",
                "description",
                "category",
                "location",
                "imageUrl",
                "featured"
            ];

            const updates = {};

            for (const field of allowedFields) {
                if (
                    Object.prototype.hasOwnProperty.call(
                        req.body,
                        field
                    )
                ) {
                    updates[field] = req.body[field];
                }
            }

            if (
                updates.imageUrl &&
                !/^https?:\/\/\S+$/i.test(updates.imageUrl)
            ) {
                return res.status(400).json({
                    message: "Please provide a valid HTTP or HTTPS image URL."
                });
            }

            const project = await Project.findByIdAndUpdate(
                req.params.id,
                updates,
                {
                    new: true,
                    runValidators: true
                }
            );

            if (!project) {
                return res.status(404).json({
                    message: "Project not found."
                });
            }

            res.json({
                success: true,
                message: "Project updated successfully.",
                project
            });

        } catch (error) {
            console.error("Update project error:", error);

            res.status(500).json({
                message: "Unable to update project."
            });
        }
    }
);

// =========================================
// DELETE PROJECT
// Architect access only
// =========================================

router.delete(
    "/:id",
    authenticateUser,
    requireArchitect,
    async (req, res) => {
        try {
            if (!mongoose.isValidObjectId(req.params.id)) {
                return res.status(400).json({
                    message: "Invalid project ID."
                });
            }

            const project = await Project.findByIdAndDelete(
                req.params.id
            );

            if (!project) {
                return res.status(404).json({
                    message: "Project not found."
                });
            }

            res.json({
                success: true,
                message: "Project deleted successfully."
            });

        } catch (error) {
            console.error("Delete project error:", error);

            res.status(500).json({
                message: "Unable to delete project."
            });
        }
    }
);

module.exports = router;
