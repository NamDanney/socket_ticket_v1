import React, { useState, useEffect } from 'react';

const SlaCountdown = ({ dueDate, isBreached }) => {
  const calculateTimeLeft = () => {
    const difference = new Date(dueDate) - new Date();
    let timeLeft = {};

    if (difference > 0) {
      timeLeft = {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    }
    return timeLeft;
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    // Cập nhật đồng hồ mỗi giây
    const timer = setTimeout(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    // Dọn dẹp timer khi component bị hủy
    return () => clearTimeout(timer);
  });

  const formatTime = (time) => {
    const parts = [];
    if (time.days > 0) parts.push(`${time.days}d`);
    if (time.hours > 0) parts.push(`${time.hours}h`);
    if (time.minutes > 0) parts.push(`${time.minutes}m`);
    // Chỉ hiển thị giây khi thời gian còn lại dưới 1 giờ
    if (time.days === 0 && time.hours === 0) {
      parts.push(`${time.minutes > 0 ? time.seconds.toString().padStart(2, '0') : time.seconds}s`);
    }
    return parts.join(' ');
  };

  const hasTimeLeft = Object.keys(timeLeft).length > 0;

  return (
    <div className={isBreached || !hasTimeLeft ? 'text-danger fw-bold' : ''}>
      {hasTimeLeft ? (
        <>
          <span>Còn lại: {formatTime(timeLeft)}</span>
          <small className="d-block text-muted fw-normal">({new Date(dueDate).toLocaleString('vi-VN')})</small>
        </>
      ) : (
        <>
          <span>Đã quá hạn</span>
          <small className="d-block text-muted fw-normal">({new Date(dueDate).toLocaleString('vi-VN')})</small>
        </>
      )}
    </div>
  );
};

export default SlaCountdown;