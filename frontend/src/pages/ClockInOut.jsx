"use client"

import { useState, useEffect } from "react"
import { Card, Button, Input, Alert, message, Spin, Typography } from "antd"
import { PlayCircleOutlined, PauseCircleOutlined, EnvironmentOutlined, ClockCircleOutlined } from "@ant-design/icons"
import { useAuth } from "../contexts/AuthContext"
import { useLocation } from "../contexts/LocationContext"
import axios from "axios"
import moment from "moment"

const { TextArea } = Input
const { Title, Text } = Typography

const ClockInOut = () => {
  const { user, updateUser } = useAuth()
  const { location, getCurrentLocation, isWithinPerimeter, locationError, isLoading } = useLocation()
  const [loading, setLoading] = useState(false)
  const [note, setNote] = useState("")
  const [organization, setOrganization] = useState(null)
  const [currentShift, setCurrentShift] = useState(null)

  useEffect(() => {
    fetchOrganization()
    if (user?.currentlyClocked) {
      fetchCurrentShift()
    }
  }, [user])

  useEffect(() => {
    // Get location on component mount
    getCurrentLocation().catch(console.error)
  }, [])

  const fetchOrganization = async () => {
    try {
      const response = await axios.get("/api/organizations/details")
      setOrganization(response.data)
    } catch (error) {
      console.error("Failed to fetch organization:", error)
      message.error("Failed to load organization details")
    }
  }

  const fetchCurrentShift = async () => {
    try {
      const response = await axios.get("/api/timesheets/my-timesheets?limit=1")
      const timesheets = response.data.timesheets
      if (timesheets.length > 0 && timesheets[0].status === "clocked_in") {
        setCurrentShift(timesheets[0])
      }
    } catch (error) {
      console.error("Failed to fetch current shift:", error)
    }
  }

  const handleClockIn = async () => {
    if (!location) {
      message.error("Please enable location access to clock in")
      return
    }

    if (!organization) {
      message.error("Organization details not available")
      return
    }

    if (!isWithinPerimeter(organization.location, organization.perimeter)) {
      message.error(`You must be within ${organization.perimeter}m of the workplace to clock in`)
      return
    }

    setLoading(true)
    try {
      const response = await axios.post("/api/timesheets/clock-in", {
        latitude: location.latitude,
        longitude: location.longitude,
        note: note.trim(),
      })

      message.success("Successfully clocked in!")
      updateUser({ currentlyClocked: true })
      setCurrentShift(response.data.timesheet)
      setNote("")
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to clock in"
      message.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleClockOut = async () => {
    if (!location) {
      message.error("Please enable location access to clock out")
      return
    }

    setLoading(true)
    try {
      const response = await axios.post("/api/timesheets/clock-out", {
        latitude: location.latitude,
        longitude: location.longitude,
        note: note.trim(),
      })

      message.success(`Successfully clocked out! Total hours: ${response.data.totalHours.toFixed(2)}h`)
      updateUser({ currentlyClocked: false })
      setCurrentShift(null)
      setNote("")
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to clock out"
      message.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const getLocationStatus = () => {
    if (isLoading) {
      return { type: "info", message: "Getting your location...", icon: <Spin size="small" /> }
    }

    if (locationError) {
      return {
        type: "error",
        message: `Location Error: ${locationError}`,
        description: "Please enable location access in your browser settings",
      }
    }

    if (!location) {
      return {
        type: "warning",
        message: "Location access required",
        description: "Please allow location access to clock in/out",
      }
    }

    if (!organization) {
      return { type: "warning", message: "Loading workplace information..." }
    }

    const withinPerimeter = isWithinPerimeter(organization.location, organization.perimeter)

    return {
      type: withinPerimeter ? "success" : "error",
      message: withinPerimeter
        ? `✅ You are within the workplace perimeter (${organization.perimeter}m)`
        : `❌ You are outside the workplace perimeter (${organization.perimeter}m)`,
      description: withinPerimeter
        ? "You can clock in/out from this location"
        : "Move closer to the workplace to clock in",
    }
  }

  const locationStatus = getLocationStatus()
  const canClockIn = location && organization && isWithinPerimeter(organization.location, organization.perimeter)
  const canClockOut = location && user?.currentlyClocked

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Current Status */}
      <Card>
        <div className="text-center">
          <div className={`clock-status ${user?.currentlyClocked ? "clocked-in" : "clocked-out"} mb-4`}>
            <ClockCircleOutlined />
            {user?.currentlyClocked ? "Currently Clocked In" : "Currently Clocked Out"}
          </div>

          {currentShift && (
            <div className="text-gray-600">
              <Text>Started at: {moment(currentShift.clockInTime).format("MMM DD, YYYY HH:mm")}</Text>
              <br />
              <Text>Duration: {moment().diff(moment(currentShift.clockInTime), "hours", true).toFixed(1)} hours</Text>
            </div>
          )}
        </div>
      </Card>

      {/* Location Status */}
      <Card
        title={
          <div className="flex items-center gap-2">
            <EnvironmentOutlined />
            Location Status
          </div>
        }
      >
        <Alert
          type={locationStatus.type}
          message={locationStatus.message}
          description={locationStatus.description}
          showIcon
          icon={locationStatus.icon}
        />

        {location && organization && (
          <div className="mt-4 text-sm text-gray-600">
            <p>Workplace: {organization.name}</p>
            <p>Address: {organization.address}</p>
            <p>Perimeter: {organization.perimeter}m radius</p>
          </div>
        )}
      </Card>

      {/* Clock In/Out Actions */}
      <Card title="Clock In/Out">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Optional Note</label>
            <TextArea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note about your shift (optional)"
              rows={3}
              maxLength={500}
            />
          </div>

          <div className="flex gap-4">
            {!user?.currentlyClocked ? (
              <Button
                type="primary"
                size="large"
                icon={<PlayCircleOutlined />}
                onClick={handleClockIn}
                loading={loading}
                disabled={!canClockIn}
                className="flex-1"
              >
                Clock In
              </Button>
            ) : (
              <Button
                type="primary"
                danger
                size="large"
                icon={<PauseCircleOutlined />}
                onClick={handleClockOut}
                loading={loading}
                disabled={!canClockOut}
                className="flex-1"
              >
                Clock Out
              </Button>
            )}

            <Button size="large" onClick={getCurrentLocation} loading={isLoading} icon={<EnvironmentOutlined />}>
              Refresh Location
            </Button>
          </div>

          {!canClockIn && !user?.currentlyClocked && (
            <Alert
              type="warning"
              message="Cannot clock in from this location"
              description="You must be within the workplace perimeter to clock in. Please move closer to your workplace."
              showIcon
            />
          )}
        </div>
      </Card>
    </div>
  )
}

export default ClockInOut
