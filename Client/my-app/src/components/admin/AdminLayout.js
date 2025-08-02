import React, { useState } from 'react';
import AdminSidebar from './AdminSidebar';
import '../../styles/AdminLayout.css';

const AdminLayout = ({ user, children }) => {
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);

  const toggleSidebar = () => {
    setSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    <div className={`admin-layout ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <AdminSidebar user={user} isCollapsed={isSidebarCollapsed} toggleSidebar={toggleSidebar} />
      <div className="admin-main-content">
        <main className="admin-page-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;