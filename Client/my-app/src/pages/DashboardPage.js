import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom'; 
import AuthContext from '../context/AuthContext';
import SocketContext from '../context/SocketContext'; // Import SocketContext
import ticketService from '../api/ticketService';

const DashboardPage = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useContext(AuthContext);
  const socket = useContext(SocketContext); // Lấy socket từ context

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        if (token) {
          const response = await ticketService.getAllTickets(token);
          setTickets(response.data);
        }
      } catch (err) {
        setError('Không thể tải danh sách ticket.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, [token]);

  // Lắng nghe sự kiện real-time
  useEffect(() => {
    if (socket) {
      const handleNewTicket = (newTicket) => {
        // Thêm ticket mới vào đầu danh sách
        setTickets(prevTickets => [newTicket, ...prevTickets]);
      };

      const handleTicketUpdate = (updatedTicket) => {
        setTickets(prevTickets => 
          prevTickets.map(ticket => 
            ticket.ticket_id === updatedTicket.ticket_id ? updatedTicket : ticket
          )
        );
      };

      socket.on('new_ticket_created', handleNewTicket);
      socket.on('ticket_list_updated', handleTicketUpdate);

      // Dọn dẹp listener khi component bị hủy
      return () => {
        socket.off('new_ticket_created', handleNewTicket);
        socket.off('ticket_list_updated', handleTicketUpdate);
      };
    }
  }, [socket]);

  if (loading) {
    return <div>Đang tải danh sách ticket...</div>;
  }

  if (error) {
    return <div style={{ color: 'red' }}>{error}</div>;
  }

  return (
    <div>
      <h1>Bảng điều khiển - Danh sách Ticket</h1>
      <Link to="/create-ticket">
        <button style={{ marginBottom: '1rem' }}>Tạo Ticket Mới</button>
      </Link>
      {tickets.length === 0 ? (
        <p>Chưa có ticket nào.</p>
      ) : (
        <table border="1" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th>Mã Ticket</th>
              <th>Tiêu đề</th>
              <th>Trạng thái</th>
              <th>Độ ưu tiên</th>
              <th>Ngày tạo</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket.ticket_id}>
                <td>
                  <Link to={`/ticket/${ticket.ticket_id}`}>
                    {ticket.ticket_number}
                  </Link>
                </td>
                <td>{ticket.subject}</td>
                <td style={{ color: ticket.color_code }}>{ticket.status_name}</td>
                <td>{ticket.priority}</td>
                <td>{new Date(ticket.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default DashboardPage;