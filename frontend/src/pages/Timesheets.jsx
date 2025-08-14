"use client"

import { useState, useEffect } from "react"
import { Table, Card, Tag, Button, DatePicker, Space, Tooltip } from "antd"
import { DownloadOutlined, EnvironmentOutlined } from "@ant-design/icons"
import axios from "axios"
import moment from "moment"

const { RangePicker } = DatePicker

const Timesheets = () => {
  const [timesheets, setTimesheets] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  })

  useEffect(() => {
    fetchTimesheets()
  }, [pagination.current, pagination.pageSize])

  const fetchTimesheets = async () => {
    setLoading(true)
    try {
      const response = await axios.get("/api/timesheets/my-timesheets", {
        params: {
          page: pagination.current,
          limit: pagination.pageSize,
        },
      })

      setTimesheets(response.data.timesheets)
      setPagination((prev) => ({
        ...prev,
        total: response.data.total,
      }))
    } catch (error) {
      console.error("Failed to fetch timesheets:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleTableChange = (newPagination) => {
    setPagination((prev) => ({
      ...prev,
      current: newPagination.current,
      pageSize: newPagination.pageSize,
    }))
  }

  const exportTimesheets = () => {
    // Simple CSV export
    const csvContent = [
      ["Date", "Clock In", "Clock Out", "Total Hours", "Status", "Clock In Note", "Clock Out Note"],
      ...timesheets.map((sheet) => [
        moment(sheet.clockInTime).format("YYYY-MM-DD"),
        moment(sheet.clockInTime).format("HH:mm"),
        sheet.clockOutTime ? moment(sheet.clockOutTime).format("HH:mm") : "",
        sheet.totalHours ? sheet.totalHours.toFixed(2) : "",
        sheet.status,
        sheet.clockInNote || "",
        sheet.clockOutNote || "",
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `timesheets-${moment().format("YYYY-MM-DD")}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const columns = [
    {
      title: "Date",
      dataIndex: "clockInTime",
      key: "date",
      render: (date) => moment(date).format("MMM DD, YYYY"),
      sorter: (a, b) => moment(a.clockInTime).unix() - moment(b.clockInTime).unix(),
    },
    {
      title: "Clock In",
      dataIndex: "clockInTime",
      key: "clockIn",
      render: (time) => (
        <div>
          <div>{moment(time).format("HH:mm")}</div>
        </div>
      ),
    },
    {
      title: "Clock Out",
      dataIndex: "clockOutTime",
      key: "clockOut",
      render: (time) => <div>{time ? <div>{moment(time).format("HH:mm")}</div> : <Tag color="green">Active</Tag>}</div>,
    },
    {
      title: "Total Hours",
      dataIndex: "totalHours",
      key: "hours",
      render: (hours) => (hours ? `${hours.toFixed(2)}h` : "-"),
      sorter: (a, b) => (a.totalHours || 0) - (b.totalHours || 0),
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
      filters: [
        { text: "Active", value: "clocked_in" },
        { text: "Completed", value: "clocked_out" },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: "Notes",
      key: "notes",
      render: (_, record) => (
        <div className="space-y-1">
          {record.clockInNote && (
            <div className="text-xs text-gray-600">
              <strong>In:</strong> {record.clockInNote}
            </div>
          )}
          {record.clockOutNote && (
            <div className="text-xs text-gray-600">
              <strong>Out:</strong> {record.clockOutNote}
            </div>
          )}
          {!record.clockInNote && !record.clockOutNote && <span className="text-gray-400">No notes</span>}
        </div>
      ),
    },
    {
      title: "Location",
      key: "location",
      render: (_, record) => (
        <Tooltip title="View clock in/out locations">
          <Button
            type="text"
            size="small"
            icon={<EnvironmentOutlined />}
            onClick={() => {
              // Could open a modal with map showing locations
              console.log("Clock in location:", record.clockInLocation)
              console.log("Clock out location:", record.clockOutLocation)
            }}
          />
        </Tooltip>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">My Timesheets</h1>
            <p className="text-gray-600">View and manage your work hour records</p>
          </div>

          <Space wrap>
            <Button icon={<DownloadOutlined />} onClick={exportTimesheets} disabled={timesheets.length === 0}>
              Export CSV
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={timesheets}
          rowKey="_id"
          loading={loading}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} timesheets`,
          }}
          onChange={handleTableChange}
          scroll={{ x: true }}
          expandable={{
            expandedRowRender: (record) => (
              <div className="bg-gray-50 p-4 rounded">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold mb-2">Clock In Details</h4>
                    <p>
                      <strong>Time:</strong> {moment(record.clockInTime).format("MMM DD, YYYY HH:mm:ss")}
                    </p>
                    <p>
                      <strong>Location:</strong> {record.clockInLocation?.coordinates?.join(", ")}
                    </p>
                    {record.clockInNote && (
                      <p>
                        <strong>Note:</strong> {record.clockInNote}
                      </p>
                    )}
                  </div>

                  {record.clockOutTime && (
                    <div>
                      <h4 className="font-semibold mb-2">Clock Out Details</h4>
                      <p>
                        <strong>Time:</strong> {moment(record.clockOutTime).format("MMM DD, YYYY HH:mm:ss")}
                      </p>
                      <p>
                        <strong>Location:</strong> {record.clockOutLocation?.coordinates?.join(", ")}
                      </p>
                      {record.clockOutNote && (
                        <p>
                          <strong>Note:</strong> {record.clockOutNote}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ),
            rowExpandable: (record) => true,
          }}
        />
      </Card>
    </div>
  )
}

export default Timesheets
