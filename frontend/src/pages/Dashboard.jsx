"use client"

import { useState, useEffect } from "react"
import { Card, Row, Col, Statistic, Table, Tag, Button, Alert } from "antd"
import {
  ClockCircleOutlined,
  TeamOutlined,
  CalendarOutlined,
  EnvironmentOutlined,
  PlayCircleOutlined,
} from "@ant-design/icons"
import { useAuth } from "../contexts/AuthContext"
import { useLocation } from "../contexts/LocationContext"
import axios from "axios"
import moment from "moment"

const Dashboard = () => {
  const { user, isManager } = useAuth()
  const { location, getCurrentLocation, isWithinPerimeter } = useLocation()
  const [loading, setLoading] = useState(true)
  const [dashboardData, setDashboardData] = useState({})
  const [recentTimesheets, setRecentTimesheets] = useState([])
  const [organization, setOrganization] = useState(null)

  useEffect(() => {
    fetchDashboardData()
    fetchOrganization()
  }, [])

  const fetchDashboardData = async () => {
    try {
      if (isManager) {
        const response = await axios.get("/api/timesheets/analytics")
        setDashboardData(response.data)
      } else {
        const response = await axios.get("/api/timesheets/my-timesheets?limit=5")
        setRecentTimesheets(response.data.timesheets)
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchOrganization = async () => {
    try {
      const response = await axios.get("/api/organizations/details")
      setOrganization(response.data)
    } catch (error) {
      console.error("Failed to fetch organization:", error)
    }
  }

  const handleQuickClockIn = async () => {
    try {
      const currentLocation = await getCurrentLocation()
      // Redirect to clock in/out page with location
      window.location.href = "/clock"
    } catch (error) {
      console.error("Failed to get location:", error)
    }
  }

  const timesheetColumns = [
    {
      title: "Date",
      dataIndex: "clockInTime",
      key: "date",
      render: (date) => moment(date).format("MMM DD, YYYY"),
    },
    {
      title: "Clock In",
      dataIndex: "clockInTime",
      key: "clockIn",
      render: (time) => moment(time).format("HH:mm"),
    },
    {
      title: "Clock Out",
      dataIndex: "clockOutTime",
      key: "clockOut",
      render: (time) => (time ? moment(time).format("HH:mm") : "-"),
    },
    {
      title: "Hours",
      dataIndex: "totalHours",
      key: "hours",
      render: (hours) => (hours ? `${hours.toFixed(2)}h` : "-"),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag color={status === "clocked_in" ? "green" : "default"}>
          {status === "clocked_in" ? "Active" : "Completed"}
        </Tag>
      ),
    },
  ]

  const staffColumns = [
    {
      title: "Staff Member",
      dataIndex: ["user", "username"],
      key: "username",
    },
    {
      title: "Clock In Time",
      dataIndex: "lastClockIn",
      key: "clockIn",
      render: (time) => moment(time).format("MMM DD, HH:mm"),
    },
    {
      title: "Duration",
      key: "duration",
      render: (_, record) => {
        const duration = moment().diff(moment(record.lastClockIn), "hours", true)
        return `${duration.toFixed(1)}h`
      },
    },
    {
      title: "Status",
      key: "status",
      render: () => <Tag color="green">Active</Tag>,
    },
  ]

  if (loading) {
    return <div>Loading...</div>
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <Card>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Welcome back, {user?.username}!</h1>
            <p className="text-gray-600">
              {isManager ? "Manage your team and track performance" : "Track your work hours and view your schedule"}
            </p>
          </div>

          {!isManager && (
            <Button
              type="primary"
              size="large"
              icon={<PlayCircleOutlined />}
              onClick={handleQuickClockIn}
              className="w-full sm:w-auto"
            >
              {user?.currentlyClocked ? "Clock Out" : "Clock In"}
            </Button>
          )}
        </div>
      </Card>

      {/* Location Status for Care Workers */}
      {!isManager && organization && (
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <EnvironmentOutlined className="text-blue-500" />
            <h3 className="text-lg font-semibold m-0">Location Status</h3>
          </div>

          {location ? (
            <div
              className={`location-status ${
                isWithinPerimeter(organization.location, organization.perimeter) ? "in-range" : "out-of-range"
              }`}
            >
              {isWithinPerimeter(organization.location, organization.perimeter) ? (
                <>✅ You are within the workplace perimeter ({organization.perimeter}m)</>
              ) : (
                <>❌ You are outside the workplace perimeter ({organization.perimeter}m)</>
              )}
            </div>
          ) : (
            <Alert
              message="Location access required"
              description="Please enable location access to clock in/out"
              type="warning"
              showIcon
            />
          )}
        </Card>
      )}

      {/* Statistics */}
      <Row gutter={[16, 16]}>
        {isManager ? (
          <>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="Currently Clocked In"
                  value={dashboardData.summary?.totalCurrentlyClocked || 0}
                  prefix={<TeamOutlined />}
                  valueStyle={{ color: "#52c41a" }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="Avg Daily Hours"
                  value={dashboardData.summary?.avgDailyHours || 0}
                  precision={1}
                  prefix={<ClockCircleOutlined />}
                  suffix="h"
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="Total Staff"
                  value={dashboardData.summary?.totalStaffTracked || 0}
                  prefix={<TeamOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="This Week"
                  value={dashboardData.dailyClockIns?.reduce((acc, day) => acc + day.count, 0) || 0}
                  prefix={<CalendarOutlined />}
                  suffix="shifts"
                />
              </Card>
            </Col>
          </>
        ) : (
          <>
            <Col xs={24} sm={12} lg={8}>
              <Card>
                <Statistic
                  title="Current Status"
                  value={user?.currentlyClocked ? "Clocked In" : "Clocked Out"}
                  valueStyle={{
                    color: user?.currentlyClocked ? "#52c41a" : "#8c8c8c",
                  }}
                  prefix={<ClockCircleOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={8}>
              <Card>
                <Statistic title="This Week's Shifts" value={recentTimesheets.length} prefix={<CalendarOutlined />} />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={8}>
              <Card>
                <Statistic
                  title="Total Hours"
                  value={recentTimesheets.reduce((acc, sheet) => acc + (sheet.totalHours || 0), 0)}
                  precision={1}
                  suffix="h"
                  prefix={<ClockCircleOutlined />}
                />
              </Card>
            </Col>
          </>
        )}
      </Row>

      {/* Data Tables */}
      {isManager ? (
        <Card title="Currently Clocked In Staff" className="w-full">
          <Table
            columns={staffColumns}
            dataSource={dashboardData.currentlyClocked || []}
            rowKey="_id"
            pagination={false}
            scroll={{ x: true }}
          />
        </Card>
      ) : (
        <Card title="Recent Timesheets" className="w-full">
          <Table
            columns={timesheetColumns}
            dataSource={recentTimesheets}
            rowKey="_id"
            pagination={false}
            scroll={{ x: true }}
          />
        </Card>
      )}
    </div>
  )
}

export default Dashboard
