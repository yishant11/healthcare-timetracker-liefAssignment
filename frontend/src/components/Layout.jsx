import { Layout as AntLayout, Menu, Button, Avatar, Dropdown } from "antd"
import { useNavigate, useLocation } from "react-router-dom"
import {
  DashboardOutlined,
  ClockCircleOutlined,
  HistoryOutlined,
  TeamOutlined,
  BarChartOutlined,
  SettingOutlined,
  LogoutOutlined,
  UserOutlined,
} from "@ant-design/icons"
import { useAuth } from "../contexts/AuthContext"

const { Header, Sider, Content } = AntLayout

const Layout = ({ children }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout, isManager } = useAuth()

  const menuItems = [
    {
      key: "/",
      icon: <DashboardOutlined />,
      label: "Dashboard",
    },
    {
      key: "/clock",
      icon: <ClockCircleOutlined />,
      label: "Clock In/Out",
    },
    {
      key: "/timesheets",
      icon: <HistoryOutlined />,
      label: "My Timesheets",
    },
    ...(isManager
      ? [
          {
            key: "/staff",
            icon: <TeamOutlined />,
            label: "Manage Staff",
          },
          {
            key: "/analytics",
            icon: <BarChartOutlined />,
            label: "Analytics",
          },
        ]
      : []),
    {
      key: "/settings",
      icon: <SettingOutlined />,
      label: "Settings",
    },
  ]

  const userMenuItems = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: `${user?.username} (${user?.role})`,
      disabled: true,
    },
    {
      type: "divider",
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Logout",
      onClick: logout,
    },
  ]

  const handleMenuClick = ({ key }) => {
    navigate(key)
  }

  return (
    <AntLayout className="min-h-screen">
      <Sider breakpoint="lg" collapsedWidth="0" className="bg-white shadow-lg" width={250}>
        <div className="p-4 border-b">
          <h2 className="text-lg font-bold text-gray-800 m-0">Healthcare Tracker</h2>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
          className="border-r-0"
        />
      </Sider>

      <AntLayout>
        <Header className="bg-white shadow-sm px-4 flex justify-between items-center">
          <div className="text-lg font-semibold text-gray-800">
            {menuItems.find((item) => item.key === location.pathname)?.label || "Dashboard"}
          </div>

          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={["click"]}>
            <Button type="text" className="flex items-center gap-2">
              <Avatar size="small" icon={<UserOutlined />} />
              <span className="hidden sm:inline">{user?.username}</span>
            </Button>
          </Dropdown>
        </Header>

        <Content className="p-4 md:p-6 bg-gray-50">
          <div className="max-w-7xl mx-auto">{children}</div>
        </Content>
      </AntLayout>
    </AntLayout>
  )
}

export default Layout
