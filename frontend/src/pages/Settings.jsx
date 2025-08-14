"use client"

import { useState, useEffect } from "react"
import { Card, Form, Button, InputNumber, message, Divider, Typography } from "antd"
import { SettingOutlined, EnvironmentOutlined, BankOutlined } from "@ant-design/icons"
import { useAuth } from "../contexts/AuthContext"
import axios from "axios"

const { Title, Text } = Typography

const Settings = () => {
  const { user, isManager } = useAuth()
  const [loading, setLoading] = useState(false)
  const [organization, setOrganization] = useState(null)
  const [form] = Form.useForm()

  useEffect(() => {
    if (isManager) {
      fetchOrganization()
    }
  }, [isManager])

  const fetchOrganization = async () => {
    try {
      const response = await axios.get("/api/organizations/details")
      setOrganization(response.data)
      form.setFieldsValue({
        perimeter: response.data.perimeter,
      })
    } catch (error) {
      console.error("Failed to fetch organization:", error)
      message.error("Failed to load organization settings")
    }
  }

  const handlePerimeterUpdate = async (values) => {
    setLoading(true)
    try {
      await axios.patch("/api/organizations/perimeter", {
        perimeter: values.perimeter,
      })

      message.success("Perimeter updated successfully")
      fetchOrganization() // Refresh data
    } catch (error) {
      console.error("Failed to update perimeter:", error)
      message.error("Failed to update perimeter")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <SettingOutlined className="text-2xl text-blue-500" />
          <div>
            <Title level={2} className="mb-1">
              Settings
            </Title>
            <Text type="secondary">Manage your account and organization settings</Text>
          </div>
        </div>
      </Card>

      {/* User Profile */}
      <Card title="Profile Information">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Text strong>Username:</Text>
            <div className="mt-1 text-gray-600">{user?.username}</div>
          </div>
          <div>
            <Text strong>Email:</Text>
            <div className="mt-1 text-gray-600">{user?.email}</div>
          </div>
          <div>
            <Text strong>Role:</Text>
            <div className="mt-1 text-gray-600 capitalize">{user?.role?.replace("_", " ")}</div>
          </div>
          <div>
            <Text strong>Member Since:</Text>
            <div className="mt-1 text-gray-600">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
            </div>
          </div>
        </div>
      </Card>

      {/* Organization Settings (Manager Only) */}
      {isManager && organization && (
        <>
          <Card
            title={
              <div className="flex items-center gap-2">
                <BankOutlined />
                Organization Information
              </div>
            }
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Text strong>Organization Name:</Text>
                <div className="mt-1 text-gray-600">{organization.name}</div>
              </div>
              <div>
                <Text strong>Address:</Text>
                <div className="mt-1 text-gray-600">{organization.address}</div>
              </div>
              <div>
                <Text strong>Location:</Text>
                <div className="mt-1 text-gray-600">
                  {organization.location.coordinates[1].toFixed(6)}, {organization.location.coordinates[0].toFixed(6)}
                </div>
              </div>
              <div>
                <Text strong>Current Perimeter:</Text>
                <div className="mt-1 text-gray-600">{organization.perimeter}m radius</div>
              </div>
            </div>
          </Card>

          <Card
            title={
              <div className="flex items-center gap-2">
                <EnvironmentOutlined />
                Location Settings
              </div>
            }
          >
            <Form form={form} layout="vertical" onFinish={handlePerimeterUpdate} className="max-w-md">
              <Form.Item
                name="perimeter"
                label="Clock-in Perimeter (meters)"
                rules={[
                  { required: true, message: "Please enter perimeter distance" },
                  { type: "number", min: 100, max: 10000, message: "Perimeter must be between 100m and 10km" },
                ]}
                extra="Set the radius within which staff can clock in/out (100m - 10km)"
              >
                <InputNumber min={100} max={10000} step={50} className="w-full" addonAfter="meters" />
              </Form.Item>

              <Form.Item>
                <Button type="primary" htmlType="submit" loading={loading} icon={<EnvironmentOutlined />}>
                  Update Perimeter
                </Button>
              </Form.Item>
            </Form>

            <Divider />

            <div className="bg-blue-50 p-4 rounded-lg">
              <Text strong className="text-blue-800">
                Location Guidelines:
              </Text>
              <ul className="mt-2 text-blue-700 text-sm space-y-1">
                <li>• Minimum perimeter: 100 meters</li>
                <li>• Maximum perimeter: 10 kilometers</li>
                <li>• Staff must be within this radius to clock in</li>
                <li>• Location is checked using GPS coordinates</li>
                <li>• Consider building size and parking areas when setting perimeter</li>
              </ul>
            </div>
          </Card>
        </>
      )}

      {/* App Information */}
      <Card title="Application Information">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Text strong>Version:</Text>
            <div className="mt-1 text-gray-600">1.0.0</div>
          </div>
          <div>
            <Text strong>Last Updated:</Text>
            <div className="mt-1 text-gray-600">December 2024</div>
          </div>
          <div>
            <Text strong>Support:</Text>
            <div className="mt-1 text-gray-600">healthcare-support@example.com</div>
          </div>
          <div>
            <Text strong>Documentation:</Text>
            <div className="mt-1">
              <a href="#" className="text-blue-600 hover:text-blue-800">
                View User Guide
              </a>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default Settings
