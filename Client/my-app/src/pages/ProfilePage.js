import React, { useState, useContext, useRef, useEffect } from 'react';
import { Tab, Nav } from 'react-bootstrap';
import AuthContext from '../context/AuthContext';
import userService from '../api/userService';
import '../styles/ProfilePage.css';

// Toast Component
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`toast-notification alert alert-${type} d-flex align-items-center`} role="alert">
      <i className={`bi ${type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'} me-2`}></i>
      <div>{message}</div>
      <button type="button" className="btn-close ms-auto" onClick={onClose}></button>
    </div>
  );
};

// Confirmation Modal Component
const ConfirmationModal = ({ show, onConfirm, onCancel, title, message, icon }) => {
  if (!show) return null;
  return (
    <div className="confirmation-modal">
      <div className="modal-content-custom">
        <div className="modal-icon"><i className={`bi ${icon}`}></i></div>
        <h4 className="fw-bold">{title}</h4>
        <p className="text-muted">{message}</p>
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onCancel}>Hủy</button>
          <button className="btn btn-primary" onClick={onConfirm}>Xác nhận</button>
        </div>
      </div>
    </div>
  );
};

const ProfilePage = () => {
  const { user, token, updateUserContext } = useContext(AuthContext);
  const avatarInputRef = useRef(null);

  // States
  const [isEditingInfo, setIsEditingInfo] = useState(false); // Trạng thái cho chế độ sửa thông tin
  const [profile, setProfile] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [selectedAvatar, setSelectedAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar_url || null);
  const [toast, setToast] = useState({ show: false, message: '', type: '' });
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Handlers
  const handleProfileChange = (e) => setProfile({ ...profile, [e.target.name]: e.target.value });
  const handlePasswordChange = (e) => setPassword({ ...password, [e.target.name]: e.target.value });

  const handleAvatarSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedAvatar(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleCancelAvatar = () => {
    setSelectedAvatar(null);
    setAvatarPreview(user?.avatar_url || null);
    avatarInputRef.current.value = null; // Reset file input
  };

  const handleSaveAvatar = () => {
    if (selectedAvatar) {
      setShowConfirmModal(true);
    }
  };

  const confirmAvatarUpload = async () => {
    const formData = new FormData();
    formData.append('avatar', selectedAvatar);
    try {
      const res = await userService.updateAvatar(formData, token);
      updateUserContext(res.data.user);
      setToast({ show: true, message: 'Cập nhật ảnh đại diện thành công!', type: 'success' });
      setSelectedAvatar(null);
    } catch (err) {
      setToast({ show: true, message: err.response?.data?.message || 'Tải ảnh lên thất bại.', type: 'danger' });
    } finally {
      setShowConfirmModal(false);
    }
  };

  // --- LOGIC MỚI CHO VIỆC SỬA THÔNG TIN ---
  const handleEditClick = () => {
    setIsEditingInfo(true);
  };

  const handleCancelEditClick = () => {
    // Hoàn tác lại thông tin về trạng thái ban đầu
    setProfile({
      full_name: user?.full_name || '',
      email: user?.email || '',
      phone: user?.phone || '',
    });
    setIsEditingInfo(false);
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await userService.updateProfile(profile, token);
      updateUserContext(res.data.user);
      setToast({ show: true, message: 'Cập nhật thông tin thành công!', type: 'success' });
      setIsEditingInfo(false); // Thoát chế độ sửa sau khi thành công
    } catch (err) {
      setToast({ show: true, message: err.response?.data?.message || 'Có lỗi xảy ra.', type: 'danger' });
    }
  };
  // --- KẾT THÚC LOGIC MỚI ---

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (password.newPassword !== password.confirmPassword) {
      setToast({ show: true, message: 'Mật khẩu mới không khớp.', type: 'danger' });
      return;
    }
    try {
      await userService.changePassword({ currentPassword: password.currentPassword, newPassword: password.newPassword }, token);
      setToast({ show: true, message: 'Đổi mật khẩu thành công!', type: 'success' });
      setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setToast({ show: true, message: err.response?.data?.message || 'Có lỗi xảy ra.', type: 'danger' });
    }
  };

  return (
    <>
      {toast.show && <Toast message={toast.message} type={toast.type} onClose={() => setToast({ ...toast, show: false })} />}
      <ConfirmationModal 
        show={showConfirmModal}
        onConfirm={confirmAvatarUpload}
        onCancel={() => setShowConfirmModal(false)}
        title="Xác nhận thay đổi"
        message="Bạn có chắc chắn muốn cập nhật ảnh đại diện mới không?"
        icon="bi-question-circle-fill"
      />

      <div className="profile-page-container">
        <div className="container">
          <div className="row">
            {/* Left Column: Avatar */}
            <div className="col-lg-4">
              <div className="profile-avatar-card">
                <div className="avatar-wrapper">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar" className="profile-avatar-img" />
                  ) : (
                    <div className="profile-avatar-default">{user?.full_name?.charAt(0)}</div>
                  )}
                  <label htmlFor="avatar-upload" className="avatar-upload-overlay">
                    <i className="bi bi-camera-fill"></i>
                  </label>
                  <input id="avatar-upload" type="file" ref={avatarInputRef} onChange={handleAvatarSelect} style={{ display: 'none' }} accept="image/*" />
                </div>
                <h4 className="fw-bold mt-3">{user?.full_name}</h4>
                <p className="text-muted">{user?.role}</p>
                
                {selectedAvatar && (
                  <div className="avatar-actions">
                    <button className="btn btn-secondary btn-sm" onClick={handleCancelAvatar}>Hủy</button>
                    <button className="btn btn-primary btn-sm" onClick={handleSaveAvatar}>Lưu ảnh</button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Info Tabs */}
            <div className="col-lg-8">
              <div className="profile-info-card">
                <Tab.Container defaultActiveKey="info">
                  <Nav variant="tabs" className="profile-tabs">
                    <Nav.Item><Nav.Link eventKey="info">Thông tin cá nhân</Nav.Link></Nav.Item>
                    <Nav.Item><Nav.Link eventKey="security">Bảo mật</Nav.Link></Nav.Item>
                  </Nav>
                  <Tab.Content className="p-4">
                    <Tab.Pane eventKey="info">
                      <div className="d-flex justify-content-between align-items-center mb-4">
                        <h5 className="mb-0">Chỉnh sửa thông tin</h5>
                        {!isEditingInfo && (
                          <button className="btn btn-outline-primary btn-sm" onClick={handleEditClick}>
                            <i className="bi bi-pencil-square me-1"></i>Sửa
                          </button>
                        )}
                      </div>
                      <form className="profile-form" onSubmit={handleProfileSubmit}>
                        <div className="mb-3">
                          <label className="form-label">Họ và tên</label>
                          <input type="text" className="form-control" name="full_name" value={profile.full_name} onChange={handleProfileChange} required disabled={!isEditingInfo} />
                        </div>
                        <div className="mb-3">
                          <label className="form-label">Email</label>
                          <input type="email" className="form-control" name="email" value={profile.email} onChange={handleProfileChange} required disabled={!isEditingInfo} />
                        </div>
                        <div className="mb-3">
                          <label className="form-label">Điện thoại</label>
                          <input type="tel" className="form-control" name="phone" value={profile.phone || ''} onChange={handleProfileChange} disabled={!isEditingInfo} />
                        </div>
                        {isEditingInfo && (
                          <div className="d-flex gap-2 mt-4">
                            <button type="button" className="btn btn-secondary" onClick={handleCancelEditClick}>Hủy</button>
                            <button type="submit" className="btn btn-success">Lưu thay đổi</button>
                          </div>
                        )}
                      </form>
                    </Tab.Pane>
                    <Tab.Pane eventKey="security">
                      <h5 className="mb-4">Đổi mật khẩu</h5>
                      <form className="profile-form" onSubmit={handlePasswordSubmit}>
                        <div className="mb-3">
                          <label className="form-label">Mật khẩu hiện tại</label>
                          <input type="password" name="currentPassword" value={password.currentPassword} onChange={handlePasswordChange} className="form-control" required />
                        </div>
                        <div className="mb-3">
                          <label className="form-label">Mật khẩu mới</label>
                          <input type="password" name="newPassword" value={password.newPassword} onChange={handlePasswordChange} className="form-control" required />
                        </div>
                        <div className="mb-3">
                          <label className="form-label">Xác nhận mật khẩu mới</label>
                          <input type="password" name="confirmPassword" value={password.confirmPassword} onChange={handlePasswordChange} className="form-control" required />
                        </div>
                        <button type="submit" className="btn btn-danger">Đổi mật khẩu</button>
                      </form>
                    </Tab.Pane>
                  </Tab.Content>
                </Tab.Container>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfilePage;