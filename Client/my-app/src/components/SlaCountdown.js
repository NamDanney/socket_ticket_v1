import React, { useState, useEffect } from 'react';

const SlaCountdown = ({ label, dueDate, completedAt }) => {
  const [timeLeft, setTimeLeft] = useState('');
  const [isPast, setIsPast] = useState(false);

  useEffect(() => {
    if (completedAt) {
      setTimeLeft(`Đã hoàn thành lúc ${new Date(completedAt).toLocaleString('vi-VN')}`);
      setIsPast(false);
      return; 
    }

    if (!dueDate) {
      setTimeLeft('Không áp dụng');
      return;
    }

    const intervalId = setInterval(() => {
      const now = new Date();
      const due = new Date(dueDate);
      const difference = due - now;

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / 1000 / 60) % 60);
        const seconds = Math.floor((difference / 1000) % 60);
        
        let remaining = '';
        if (days > 0) remaining += `${days} ngày `;
        if (hours > 0 || days > 0) remaining += `${hours} giờ `;
        remaining += `${minutes} phút ${seconds} giây`;

        setTimeLeft(`Còn lại: ${remaining}`);
        setIsPast(false);
      } else {
        const pastDifference = now - due;
        const days = Math.floor(pastDifference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((pastDifference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((pastDifference / 1000 / 60) % 60);

        let pastTime = '';
        if (days > 0) pastTime += `${days} ngày `;
        if (hours > 0 || days > 0) pastTime += `${hours} giờ `;
        pastTime += `${minutes} phút`;

        setTimeLeft(`Đã trễ: ${pastTime}`);
        setIsPast(true);
      }
    }, 1000);

    return () => clearInterval(intervalId);
  }, [dueDate, completedAt]);

  const valueClassName = completedAt ? 'text-success fw-bold' : (isPast ? 'text-danger fw-bold' : 'text-warning fw-bold');

  return (
    <div className="info-item">
      <span className="info-label">{label}</span>
      <span className={`info-value ${valueClassName}`}>
        {timeLeft}
      </span>
    </div>
  );
};

export default SlaCountdown;