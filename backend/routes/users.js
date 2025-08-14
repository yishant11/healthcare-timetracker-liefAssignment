const express = require("express")
const User = require("../models/User")
const { auth, requireRole } = require("../middleware/auth")

const router = express.Router()

// Get current user profile
router.get("/profile", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password")
      .populate("organizationId", "name address location perimeter")

    res.json(user)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

// Get all users in organization (Manager only)
router.get("/organization-staff", [auth, requireRole(["manager"])], async (req, res) => {
  try {
    const users = await User.find({
      organizationId: req.user.organizationId,
      role: "care_worker",
    }).select("-password")

    res.json(users)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

// Update user status (Manager only)
router.patch("/status/:userId", [auth, requireRole(["manager"])], async (req, res) => {
  try {
    const { userId } = req.params
    const { isActive } = req.body

    const user = await User.findOneAndUpdate(
      {
        _id: userId,
        organizationId: req.user.organizationId,
      },
      { isActive },
      { new: true },
    ).select("-password")

    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    res.json(user)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router
