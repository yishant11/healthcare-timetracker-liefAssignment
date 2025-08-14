"use client"

import { useState, useEffect } from "react"
import { Table, Card, Tag, Button, Switch, message, Space, Modal } from "antd"
import { TeamOutlined, EyeOutlined } from "@ant-design/icons"
import axios from "axios"
import moment from "moment"

const ManageStaff = () => {
  const [staff, setStaff] = useState([])
  const [timesheets, setTimesheets] = useState([])
  const [loading, setLoading] = useState(true)
  const [timesheetsLoading, setTimesheetsLoading] = useState(false)
  const [selectedStaff, setSelectedStaff] = useState(null)
  const [modalVisible, setModalVisible] = useState(false)

  useEffect(() => {
    fetchStaff()
    fetchAllTimesheets()
  }, [])

  const fetchStaff = async () => {
    try {
      const response = await axios.get("/api/users/organization-staff")
      setStaff(response.data)
    } catch (error) {
      console.error("Failed to fetch staff:", error)
      message.error("Failed to load staff data")
    }
  }

  const fetchAllTimesheets = async () => {
    setTimesheetsLoading(true)
    try {
      const response = await axios.get("/api/timesheets/all?limit=50")
      setTimesheets(response.data.timesheets)
    } catch (error) {
      console.error("Failed to fetch timesheets:", error)
      message.error("Failed to load timesheet data")
    } finally {
      setTimesheetsLoading(false)
      setLoading(false)
    }
  }

  const handleStatusChange = async (userId, isActive) => {
    try {
      await axios.patch(`/api/users/status/${userId}`, { isActive })
      message.success(`Staff member ${isActive ? "activated" : "deactivated"} successfully`)
      fetchStaff() // Refresh the list
    } catch (error) {
      console.error("Failed to update staff status:", error)
      message.error("Failed to update staff status")
    }
  }

  const viewStaffDetails = (staffMember) => {
    setSelectedStaff(staffMember)
    setModalVisible(true)
  }

  const staffColumns = [
    {
      title: "Name",
      dataIndex: "username",
      key: "username",
      render: (name) => <strong>{name}</strong>,
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Status",
      key: "status",
      render: (_, record) => (
        <div className="space-y-1">
          <Tag color={record.currentlyClocked ? "green" : "default"}>
            {record.currentlyClocked ? "Clocked In" : "Clocked Out"}
          </Tag>
          <Tag color={record.isActive ? "blue" : "red"}>{record.isActive ? "Active" : "Inactive"}</Tag>
        </div>
      ),
    },
    {
      title: "Last Activity",
      key: "lastActivity",
      render: (_, record) => {
        const lastActivity = record.lastClockIn || record.lastClockOut
        return lastActivity ? moment(lastActivity).format("MMM DD, HH:mm") : "No activity"
      },
    },
    {
      title: "Active Status",
      key: "activeToggle",
      render: (_, record) => (
        <Switch
          checked={record.isActive}
          onChange={(checked) => handleStatusChange(record._id, checked)}
          checkedChildren="Active"
          unCheckedChildren="Inactive"
        />
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Button type="primary" size="small" icon={<EyeOutlined />} onClick={() => viewStaffDetails(record)}>
            View Details
          </Button>
        </Space>
      ),
    },
  ]

  const timesheetColumns = [
    {
      title: "Staff Member",
      dataIndex: ["userId", "username"],
      key: "username",
    },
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

  const getStaffTimesheets = (staffId) => {
    return timesheets.filter((timesheet) => timesheet.userId._id === staffId)
  }

  const calculateStaffStats = (staffId) => {
    const staffTimesheets = getStaffTimesheets(staffId)
    const totalHours = staffTimesheets.reduce((acc, sheet) => acc + (sheet.totalHours || 0), 0)
    const totalShifts = staffTimesheets.length
    const avgHours = totalShifts > 0 ? totalHours / totalShifts : 0

    return { totalHours, totalShifts, avgHours }
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <TeamOutlined className="text-2xl text-blue-500" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-1">Manage Staff</h1>
            <p className="text-gray-600">Monitor and manage your care workers</p>
          </div>
        </div>

        <Table
          columns={staffColumns}
          dataSource={staff}
          rowKey="_id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} staff members`,
          }}
          scroll={{ x: true }}
        />
      </Card>

      <Card title="Recent Timesheet Activity">
        <Table
          columns={timesheetColumns}
          dataSource={timesheets}
          rowKey="_id"
          loading={timesheetsLoading}
          pagination={{
            pageSize: 15,
            showSizeChanger: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} timesheet entries`,
          }}
          scroll={{ x: true }}
        />
      </Card>

      {/* Staff Details Modal */}
      <Modal
        title={`Staff Details - ${selectedStaff?.username}`}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={800}
      >
        {selectedStaff && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold mb-2">Basic Information</h3>
                <p>
                  <strong>Name:</strong> {selectedStaff.username}
                </p>
                <p>
                  <strong>Email:</strong> {selectedStaff.email}
                </p>
                <p>
                  <strong>Role:</strong> {selectedStaff.role}
                </p>
                <p>
                  <strong>Status:</strong>
                  <Tag color={selectedStaff.isActive ? "green" : "red"} className="ml-2">
                    {selectedStaff.isActive ? "Active" : "Inactive"}
                  </Tag>
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Current Status</h3>
                <p>
                  <strong>Currently:</strong>
                  <Tag color={selectedStaff.currentlyClocked ? "green" : "default"} className="ml-2">
                    {selectedStaff.currentlyClocked ? "Clocked In" : "Clocked Out"}
                  </Tag>
                </p>
                <p>
                  <strong>Last Clock In:</strong>{" "}
                  {selectedStaff.lastClockIn ? moment(selectedStaff.lastClockIn).format("MMM DD, YYYY HH:mm") : "Never"}
                </p>
                <p>
                  <strong>Last Clock Out:</strong>{" "}
                  {selectedStaff.lastClockOut
                    ? moment(selectedStaff.lastClockOut).format("MMM DD, YYYY HH:mm")
                    : "Never"}
                </p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Performance Summary</h3>
              {(() => {
                const stats = calculateStaffStats(selectedStaff._id)
                return (
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-3 bg-blue-50 rounded">
                      <div className="text-2xl font-bold text-blue-600">{stats.totalHours.toFixed(1)}</div>
                      <div className="text-sm text-gray-600">Total Hours</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded">
                      <div className="text-2xl font-bold text-green-600">{stats.totalShifts}</div>
                      <div className="text-sm text-gray-600">Total Shifts</div>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded">
                      <div className="text-2xl font-bold text-purple-600">{stats.avgHours.toFixed(1)}</div>
                      <div className="text-sm text-gray-600">Avg Hours/Shift</div>
                    </div>
                  </div>
                )
              })()}
            </div>

            <div>
              <h3 className="font-semibold mb-2">Recent Timesheets</h3>
              <Table
                columns={timesheetColumns.filter((col) => col.key !== "username")}
                dataSource={getStaffTimesheets(selectedStaff._id).slice(0, 10)}
                rowKey="_id"
                pagination={false}
                size="small"
                scroll={{ x: true }}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default ManageStaff
