import { useEffect, useState } from 'react';
import api from '../utils/axiosConfig';
import { useAuth } from '../context/AuthContext';
import ResourcesSidebar from '../components/ResourcesSidebar';

const BookingsPage = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ type: '', message: '' });

  const loadBookings = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const endpoint = user.role === 'ADMIN' ? '/bookings' : '/bookings/me';
      const response = await api.get(endpoint);
      setBookings(response.data || []);
    } catch {
      setToast({ type: 'error', message: 'Failed to load bookings' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, [user]);

  const reviewBooking = async (bookingId, status) => {
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status, reason: status === 'REJECTED' ? 'Admin review' : 'Approved by admin' });
      setToast({ type: 'success', message: `Booking ${status.toLowerCase()} successfully` });
      await loadBookings();
    } catch {
      setToast({ type: 'error', message: 'Failed to update booking' });
    }
  };

  return (
    <div className="resources-shell">
      <ResourcesSidebar />
      <main className="resources-shell__content">
        <section className="resources-hero">
          <div>
            <h1>{user?.role === 'ADMIN' ? 'Booking Management' : 'My Bookings'}</h1>
            <p>{user?.role === 'ADMIN' ? 'Review all resource booking requests and control approvals.' : 'Track your submitted booking requests and their current status.'}</p>
          </div>
        </section>

        {toast.message && <div className={`toast toast--${toast.type}`}>{toast.message}</div>}

        {!user ? (
          <div className="resources-empty">Please sign in to view booking details.</div>
        ) : loading ? (
          <div className="resources-empty">Loading bookings...</div>
        ) : bookings.length === 0 ? (
          <div className="resources-empty">No bookings available yet.</div>
        ) : (
          <div className="booking-table-wrap">
            <table className="booking-table">
              <thead>
                <tr>
                  <th>Resource</th>
                  {user.role === 'ADMIN' && <th>User</th>}
                  <th>Date</th>
                  <th>Time</th>
                  <th>Purpose</th>
                  <th>Status</th>
                  {user.role === 'ADMIN' && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>{booking.resourceName}</td>
                    {user.role === 'ADMIN' && <td>{booking.userName || booking.userEmail}</td>}
                    <td>{booking.bookingDate}</td>
                    <td>{booking.startTime} - {booking.endTime}</td>
                    <td>{booking.purpose}</td>
                    <td><span className={`status-pill status-pill--table status-pill--${booking.status.toLowerCase()}`}>{booking.status}</span></td>
                    {user.role === 'ADMIN' && (
                      <td className="booking-table__actions">
                        <button type="button" className="resource-card__icon-btn" onClick={() => reviewBooking(booking.id, 'APPROVED')}>✓</button>
                        <button type="button" className="resource-card__icon-btn resource-card__icon-btn--danger" onClick={() => reviewBooking(booking.id, 'REJECTED')}>✕</button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

export default BookingsPage;
