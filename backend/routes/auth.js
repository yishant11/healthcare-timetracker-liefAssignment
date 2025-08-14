const express = require("express")
const jwt = require("jsonwebtoken")
const { body, validationResult } = require("express-validator")
const User = require("../models/User")
const Organization = require("../models/Organization")
require('dotenv').config()

const router = express.Router()

// Register
router.post(
  "/register",
  [
    body("username").trim().isLength({ min: 3 }).withMessage("Username must be at least 3 characters"),
    body("email").isEmail().withMessage("Please provide a valid email"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    body("role").isIn(["manager", "care_worker"]).withMessage("Invalid role"),
    body("organizationName")
      .optional()
      .trim()
      .isLength({ min: 2 })
      .withMessage("Organization name must be at least 2 characters"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { username, email, password, role, organizationName, organizationAddress, latitude, longitude } = req.body

      // Check if user already exists
      const existingUser = await User.findOne({
        $or: [{ email }, { username }],
      })

      if (existingUser) {
        return res.status(400).json({ message: "User already exists" })
      }

      let organizationId

      // If registering as manager, create organization
      if (role === "manager") {
        if (!organizationName || !organizationAddress || !latitude || !longitude) {
          return res.status(400).json({ message: "Organization details required for manager registration" })
        }

        const organization = new Organization({
          name: organizationName,
          address: organizationAddress,
          location: {
            type: "Point",
            coordinates: [longitude, latitude],
          },
        })

        await organization.save()
        organizationId = organization._id
      } else {
        // For care workers, they need to provide organization ID
        if (!req.body.organizationId) {
          return res.status(400).json({ message: "Organization ID required for care worker registration" })
        }
        organizationId = req.body.organizationId
      }

      const user = new User({
        username,
        email,
        password,
        role,
        organizationId,
      })

      await user.save()

      const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE })

      res.status(201).json({
        token,
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
          organizationId: user.organizationId,
        },
      })
    } catch (error) {
      console.error(error)
      res.status(500).json({ message: "Server error" })
    }
  },
)

// Login
router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Please provide a valid email"),
    body("password").exists().withMessage("Password is required"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { email, password } = req.body

      const user = await User.findOne({ email }).populate("organizationId")
      if (!user) {
        return res.status(400).json({ message: "Invalid credentials" })
      }

      const isMatch = await user.comparePassword(password)
      if (!isMatch) {
        return res.status(400).json({ message: "Invalid credentials" })
      }

      const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE })

      res.json({
        token,
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
          organizationId: user.organizationId,
          currentlyClocked: user.currentlyClocked,
          organization: user.organizationId,
        },
      })
    } catch (error) {
      console.error(error)
      res.status(500).json({ message: "Server error" })
    }
  },
)

module.exports = router
