"use client"

import { useState, useEffect } from "react"
import { Form, Input, Button, Card, Alert, Typography, Select, Row, Col } from "antd"
import { UserOutlined, LockOutlined, MailOutlined, BankOutlined } from "@ant-design/icons"
import { Link, Navigate } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import axios from "axios"

const { Title, Text } = Typography
const { Option } = Select

const Register = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [organizations, setOrganizations] = useState([ { name: "Orga", address: "" }])
  const [selectedRole, setSelectedRole] = useState("care_worker")
  const { register, isAuthenticated } = useAuth()

  useEffect(() => {
    fetchOrganizations()
  }, [])

  const fetchOrganizations = async () => {
    try {
      const response = await axios.get("/api/organizations/list")
      console.log("Response is :",response);
      setOrganizations(response.data)
    } catch (error) {
      console.error("Failed to fetch organizations:", error)
    }
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  const onFinish = async (values) => {
    setLoading(true)
    setError("")

    const result = await register(values)

    if (!result.success) {
      setError(result.message)
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-lg">
        <div className="text-center mb-6">
          <Title level={2} className="text-gray-800 mb-2">
            Join Healthcare Tracker
          </Title>
          <Text type="secondary">Create your account to start tracking work hours</Text>
        </div>

        {error && <Alert message={error} type="error" showIcon className="mb-4" />}

        <Form
          name="register"
          onFinish={onFinish}
          layout="vertical"
          size="large"
          initialValues={{ role: "care_worker" }}
        >
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="username"
                label="Username"
                rules={[
                  { required: true, message: "Please input your username!" },
                  { min: 3, message: "Username must be at least 3 characters!" },
                ]}
              >
                <Input prefix={<UserOutlined />} placeholder="Enter username" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12}>
              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { required: true, message: "Please input your email!" },
                  { type: "email", message: "Please enter a valid email!" },
                ]}
              >
                <Input prefix={<MailOutlined />} placeholder="Enter email" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="password"
                label="Password"
                rules={[
                  { required: true, message: "Please input your password!" },
                  { min: 6, message: "Password must be at least 6 characters!" },
                ]}
              >
                <Input.Password prefix={<LockOutlined />} placeholder="Enter password" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12}>
              <Form.Item name="role" label="Role" rules={[{ required: true, message: "Please select your role!" }]}>
                <Select placeholder="Select your role" onChange={setSelectedRole}>
                  <Option value="care_worker">Care Worker</Option>
                  <Option value="manager">Manager</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          {selectedRole === "care_worker" && (
            <Form.Item
              name="organizationId"
              label="Organization"
              rules={[{ required: true, message: "Please select an organization!" }]}
            >
              <Select placeholder="Select your organization" showSearch optionFilterProp="children">
                {organizations.map((org) => (
                  <Option key={org._id} value={org._id}>
                    {org.name} - {org.address}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          )}

          {selectedRole === "manager" && (
            <>
              <Form.Item
                name="organizationName"
                label="Organization Name"
                rules={[{ required: true, message: "Please input organization name!" }]}
              >
                <Input prefix={<BankOutlined />} placeholder="Enter organization name" />
              </Form.Item>

              <Form.Item
                name="organizationAddress"
                label="Organization Address"
                rules={[{ required: true, message: "Please input organization address!" }]}
              >
                <Input.TextArea placeholder="Enter full address" rows={2} />
              </Form.Item>

              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="latitude"
                    label="Latitude"
                    rules={[{ required: true, message: "Please input latitude!" }]}
                  >
                    <Input type="number" step="any" placeholder="e.g., 40.7128" />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12}>
                  <Form.Item
                    name="longitude"
                    label="Longitude"
                    rules={[{ required: true, message: "Please input longitude!" }]}
                  >
                    <Input type="number" step="any" placeholder="e.g., -74.0060" />
                  </Form.Item>
                </Col>
              </Row>
            </>
          )}

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} className="w-full">
              Create Account
            </Button>
          </Form.Item>
        </Form>

        <div className="text-center">
          <Text type="secondary">
            Already have an account?{" "}
            <Link to="/login" className="text-blue-600 hover:text-blue-800">
              Sign in here
            </Link>
          </Text>
        </div>
      </Card>
    </div>
  )
}

export default Register
