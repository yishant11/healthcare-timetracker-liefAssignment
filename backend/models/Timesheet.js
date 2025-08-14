const mongoose = require("mongoose")

const timesheetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },
    clockInTime: {
      type: Date,
      required: true,
    },
    clockOutTime: {
      type: Date,
    },
    clockInLocation: {
      type: {
        type: String,
        enum: ["Point"],
        required:true
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    clockOutLocation: {
      type: {
        type: String,
        enum: ["Point"],
      },
      coordinates: [Number],
    },
    clockInNote: {
      type: String,
      maxlength: 500,
    },
    clockOutNote: {
      type: String,
      maxlength: 500,
    },
    totalHours: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["clocked_in", "clocked_out"],
      default: "clocked_in",
    },
  },
  {
    timestamps: true,
  },
)

// Create geospatial index
timesheetSchema.index({ clockInLocation: "2dsphere" })
timesheetSchema.index({ clockOutLocation: "2dsphere" })

// Calculate total hours when clocking out
timesheetSchema.pre("save", function (next) {
  // Ensure we only calculate this when the document is being finalized on clock-out
  if (this.isModified("clockOutTime") && this.clockOutTime && this.clockInTime) {
    const diffMs = this.clockOutTime - this.clockInTime;
    this.totalHours = diffMs / (1000 * 60 * 60); // Convert milliseconds to hours
  }
  next();
});

module.exports = mongoose.model("Timesheet", timesheetSchema)
