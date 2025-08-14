"use client"

import { useState, useEffect } from "react"
import { Card, Row, Col, Statistic, Table, DatePicker, Select, Button } from "antd"
import {
  BarChartOutlined,
  TeamOutlined,
  ClockCircleOutlined,
  CalendarOutlined,
  DownloadOutlined,
} from "@ant-design/icons"
import axios from "axios"
import moment from "moment"

const { RangePicker } = DatePicker
const { Option } = Select

const Analytics = () => {
  const [analytics, setAnalytics] = useState({})
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState([moment().subtract(7, "days"), moment()])

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    setLoading(true)
    try {
      const response = await axios.get("/api/timesheets/analytics")
      setAnalytics(response.data)
    } catch (error) {
      console.error("Failed to fetch analytics:", error)
    } finally {
      setLoading(false)
    }
  }

  const exportAnalytics = () => {
    // Export analytics data as CSV
    const csvData = [
      ["Metric", "Value"],
      ["Currently Clocked In", analytics.summary?.totalCurrentlyClocked || 0],
      ["Average Daily Hours", (analytics.summary?.avgDailyHours || 0).toFixed(2)],
      ["Total Staff Tracked", analytics.summary?.totalStaffTracked || 0],
      [""],
      ["Staff Performance"],
      ["Staff Name", "Total Hours", "Total Shifts", "Avg Hours/Shift"],
      ...(analytics.staffHours || []).map((staff) => [
        staff.username,
        staff.totalHours.toFixed(2),
        staff.totalShifts,
        (staff.totalHours / staff.totalShifts).toFixed(2),
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvData], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `analytics-${moment().format("YYYY-MM-DD")}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const staffColumns = [
    {
      title: "Staff Member",
      dataIndex: "username",
      key: "username",
      render: (name) => <strong>{name}</strong>,
    },
    {
      title: "Total Hours",
      dataIndex: "totalHours",
      key: "totalHours",
      render: (hours) => `${hours.toFixed(2)}h`,
      sorter: (a, b) => a.totalHours - b.totalHours,
    },
    {
      title: "Total Shifts",
      dataIndex: "totalShifts",
      key: "totalShifts",
      sorter: (a, b) => a.totalShifts - b.totalShifts,
    },
    {
      title: "Avg Hours/Shift",
      key: "avgHours",
      render: (_, record) => `${(record.totalHours / record.totalShifts).toFixed(2)}h`,
      sorter: (a, b) => a.totalHours / a.totalShifts - b.totalHours / b.totalShifts,
    },
    {
      title: "Performance",
      key: "performance",
      render: (_, record) => {
        const avgHours = record.totalHours / record.totalShifts
        const overallAvg = analytics.summary?.avgDailyHours || 0

        if (avgHours > overallAvg * 1.1) {
          return <span className="text-green-600 font-semibold">Above Average</span>
        } else if (avgHours < overallAvg * 0.9) {
          return <span className="text-red-600 font-semibold">Below Average</span>
        } else {
          return <span className="text-blue-600 font-semibold">Average</span>
        }
      },
    },
  ]

  const dailyColumns = [
    {
      title: "Date",
      dataIndex: "_id",
      key: "date",
      render: (date) => moment(date).format("MMM DD, YYYY"),
    },
    {
      title: "Clock-ins",
      dataIndex: "count",
      key: "count",
    },
    {
      title: "Avg Hours",
      key: "avgHours",
      render: (_, record) => {
        const avgData = analytics.avgHoursPerDay?.find((item) => item._id === record._id)
        return avgData ? `${avgData.avgHours.toFixed(2)}h` : "-"
      },
    },
  ]

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="flex items-center gap-3">
            <BarChartOutlined className="text-2xl text-blue-500" />
            <div>
              <h1 className="text-2xl font-bold text-gray-800 mb-1">Analytics Dashboard</h1>
              <p className="text-gray-600">Monitor team performance and attendance</p>
            </div>
          </div>

          <Button icon={<DownloadOutlined />} onClick={exportAnalytics} type="primary">
            Export Report
          </Button>
        </div>

        {/* Summary Statistics */}
        <Row gutter={[16, 16]} className="mb-6">
          <Col xs={24} sm={12} lg={6}>
            <Card className="text-center">
              <Statistic
                title="Currently Active"
                value={analytics.summary?.totalCurrentlyClocked || 0}
                prefix={<TeamOutlined />}
                valueStyle={{ color: "#52c41a" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="text-center">
              <Statistic
                title="Avg Daily Hours"
                value={analytics.summary?.avgDailyHours || 0}
                precision={1}
                prefix={<ClockCircleOutlined />}
                suffix="h"
                valueStyle={{ color: "#1890ff" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="text-center">
              <Statistic
                title="Total Staff"
                value={analytics.summary?.totalStaffTracked || 0}
                prefix={<TeamOutlined />}
                valueStyle={{ color: "#722ed1" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="text-center">
              <Statistic
                title="Weekly Clock-ins"
                value={analytics.dailyClockIns?.reduce((acc, day) => acc + day.count, 0) || 0}
                prefix={<CalendarOutlined />}
                valueStyle={{ color: "#fa8c16" }}
              />
            </Card>
          </Col>
        </Row>
      </Card>

      {/* Currently Clocked In Staff */}
      <Card title="Currently Active Staff">
        {analytics.currentlyClocked && analytics.currentlyClocked.length > 0 ? (
          <Table
            dataSource={analytics.currentlyClocked}
            rowKey="_id"
            pagination={false}
            columns={[
              {
                title: "Staff Member",
                dataIndex: "username",
                key: "username",
              },
              {
                title: "Email",
                dataIndex: "email",
                key: "email",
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
            ]}
            scroll={{ x: true }}
          />
        ) : (
          <div className="text-center py-8 text-gray-500">No staff currently clocked in</div>
        )}
      </Card>

      {/* Staff Performance */}
      <Card title="Staff Performance (Last 7 Days)">
        <Table
          columns={staffColumns}
          dataSource={analytics.staffHours || []}
          rowKey="_id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
          }}
          scroll={{ x: true }}
        />
      </Card>

      {/* Daily Activity */}
      <Card title="Daily Activity (Last 7 Days)">
        <Table
          columns={dailyColumns}
          dataSource={analytics.dailyClockIns || []}
          rowKey="_id"
          loading={loading}
          pagination={false}
          scroll={{ x: true }}
        />
      </Card>
    </div>
  )
}

export default Analytics
