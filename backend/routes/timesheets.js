const express = require("express")
const { body, validationResult } = require("express-validator")
const Timesheet = require("../models/Timesheet")
const User = require("../models/User")
const Organization = require("../models/Organization")
const { auth, requireRole } = require("../middleware/auth")

const router = express.Router()

// Calculate distance between two points (Haversine formula)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3 // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180
  const φ2 = (lat2 * Math.PI) / 180
  const Δφ = ((lat2 - lat1) * Math.PI) / 180
  const Δλ = ((lon2 - lon1) * Math.PI) / 180

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return R * c // Distance in meters
}

// Clock In
router.post(
  "/clock-in",
  [
    auth,
    body("latitude").isFloat().withMessage("Valid latitude required"),
    body("longitude").isFloat().withMessage("Valid longitude required"),
    body("note").optional().isLength({ max: 500 }).withMessage("Note must be less than 500 characters"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { latitude, longitude, note } = req.body
      const userId = req.user._id

      // Check if user is already clocked in
      if (req.user.currentlyClocked) {
        return res.status(400).json({ message: "You are already clocked in" })
      }

      // Get organization details
      const organization = await Organization.findById(req.user.organizationId)
      if (!organization) {
        return res.status(404).json({ message: "Organization not found" })
      }

      // Check if user is within perimeter
      const distance = calculateDistance(
        latitude,
        longitude,
        organization.location.coordinates[1], // latitude
        organization.location.coordinates[0], // longitude
      )

      if (distance > organization.perimeter) {
        return res.status(400).json({
          message: `You must be within ${organization.perimeter}m of the workplace to clock in. You are ${Math.round(distance)}m away.`,
          distance: Math.round(distance),
          maxDistance: organization.perimeter,
        })
      }

      // Create timesheet entry
      const timesheet = new Timesheet({
        userId,
        organizationId: req.user.organizationId,
        clockInTime: new Date(),
        clockInLocation: {
          type: "Point",
          coordinates: [longitude, latitude],
        },
        clockInNote: note,
        status: "clocked_in",
      })

      await timesheet.save()

      // Update user status
      await User.findByIdAndUpdate(userId, {
        currentlyClocked: true,
        lastClockIn: new Date(),
      })

      res.status(201).json({
        message: "Successfully clocked in",
        timesheet: timesheet,
        distance: Math.round(distance),
      })
    } catch (error) {
      console.error(error)
      res.status(500).json({ message: "Server error" })
    }
  },
)

// Clock Out
router.post(
  "/clock-out",
  [
    auth,
    body("latitude").isFloat().withMessage("Valid latitude required"),
    body("longitude").isFloat().withMessage("Valid longitude required"),
    body("note").optional().isLength({ max: 500 }).withMessage("Note must be less than 500 characters"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { latitude, longitude, note } = req.body
      const userId = req.user._id

      // Check if user is currently clocked in
      if (!req.user.currentlyClocked) {
        return res.status(400).json({ message: "You are not currently clocked in" })
      }

      // Find the active timesheet
      const timesheet = await Timesheet.findOne({
        userId,
        status: "clocked_in",
      }).sort({ clockInTime: -1 })

      if (!timesheet) {
        return res.status(404).json({ message: "No active clock-in found" })
      }

      // Update timesheet
      timesheet.clockOutTime = new Date()
      timesheet.clockOutLocation = {
        type: "Point",
        coordinates: [longitude, latitude],
      }
      timesheet.clockOutNote = note
      timesheet.status = "clocked_out"

      await timesheet.save()

      // Update user status
      await User.findByIdAndUpdate(userId, {
        currentlyClocked: false,
        lastClockOut: new Date(),
      })

      res.json({
        message: "Successfully clocked out",
        timesheet: timesheet,
        totalHours: timesheet.totalHours,
      })
    } catch (error) {
      console.error(error)
      res.status(500).json({ message: "Server error" })
    }
  },
)

// Get user's timesheets
router.get("/my-timesheets", auth, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query

    const timesheets = await Timesheet.find({ userId: req.user._id })
      .sort({ clockInTime: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate("organizationId", "name address")

    const total = await Timesheet.countDocuments({ userId: req.user._id })

    res.json({
      timesheets,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

// Get all timesheets (Manager only)
router.get("/all", [auth, requireRole(["manager"])], async (req, res) => {
  try {
    const { page = 1, limit = 20, status, userId } = req.query

    const query = { organizationId: req.user.organizationId }

    if (status) query.status = status
    if (userId) query.userId = userId

    const timesheets = await Timesheet.find(query)
      .sort({ clockInTime: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate("userId", "username email")
      .populate("organizationId", "name address")

    const total = await Timesheet.countDocuments(query)

    res.json({
      timesheets,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

// Get analytics (Manager only)
router.get("/analytics", [auth, requireRole(["manager"])], async (req, res) => {
  try {
    const organizationId = req.user.organizationId
    const now = new Date()
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

    // Currently clocked in staff
    const currentlyClocked = await User.find({
      organizationId,
      currentlyClocked: true,
    }).select("username email lastClockIn")

    // Average hours per day (last 7 days)
    const avgHoursResult = await Timesheet.aggregate([
      {
        $match: {
          organizationId: organizationId,
          clockOutTime: { $gte: oneWeekAgo },
          status: "clocked_out",
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$clockInTime" },
          },
          avgHours: { $avg: "$totalHours" },
          totalStaff: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ])

    // Total hours per staff (last 7 days)
    const staffHours = await Timesheet.aggregate([
      {
        $match: {
          organizationId: organizationId,
          clockOutTime: { $gte: oneWeekAgo },
          status: "clocked_out",
        },
      },
      {
        $group: {
          _id: "$userId",
          totalHours: { $sum: "$totalHours" },
          totalShifts: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $unwind: "$user",
      },
      {
        $project: {
          username: "$user.username",
          email: "$user.email",
          totalHours: 1,
          totalShifts: 1,
        },
      },
      { $sort: { totalHours: -1 } },
    ])

    // Daily clock-ins (last 7 days)
    const dailyClockIns = await Timesheet.aggregate([
      {
        $match: {
          organizationId: organizationId,
          clockInTime: { $gte: oneWeekAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$clockInTime" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ])

    res.json({
      currentlyClocked,
      avgHoursPerDay: avgHoursResult,
      staffHours,
      dailyClockIns,
      summary: {
        totalCurrentlyClocked: currentlyClocked.length,
        avgDailyHours: avgHoursResult.reduce((acc, day) => acc + day.avgHours, 0) / (avgHoursResult.length || 1),
        totalStaffTracked: staffHours.length,
      },
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router
