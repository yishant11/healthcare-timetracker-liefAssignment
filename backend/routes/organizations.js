const express = require("express")
const Organization = require("../models/Organization")
const { auth, requireRole } = require("../middleware/auth")

const router = express.Router()

// Get organization details
router.get("/details", auth, async (req, res) => {
  try {
    const organization = await Organization.findById(req.user.organizationId)

    if (!organization) {
      return res.status(404).json({ message: "Organization not found" })
    }

    res.json(organization)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

// Update organization perimeter (Manager only)
router.patch("/perimeter", [auth, requireRole(["manager"])], async (req, res) => {
  try {
    const { perimeter } = req.body

    if (perimeter < 100 || perimeter > 10000) {
      return res.status(400).json({ message: "Perimeter must be between 100m and 10km" })
    }

    const organization = await Organization.findByIdAndUpdate(req.user.organizationId, { perimeter }, { new: true })

    if (!organization) {
      return res.status(404).json({ message: "Organization not found" })
    }

    res.json(organization)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

// Get all organizations (for care worker registration)
router.get("/list", async (req, res) => {
  try {
    const organizations = await Organization.find({ isActive: true }).select("name address _id")

    res.json(organizations)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router
