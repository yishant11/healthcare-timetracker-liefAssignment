const mongoose = require("mongoose")

const organizationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    perimeter: {
      type: Number, // radius in meters
      default: 2000, // 2km default
      min: 100,
      max: 10000,
    },
    address: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
)

// Create geospatial index
organizationSchema.index({ location: "2dsphere" })

module.exports = mongoose.model("Organization", organizationSchema)
