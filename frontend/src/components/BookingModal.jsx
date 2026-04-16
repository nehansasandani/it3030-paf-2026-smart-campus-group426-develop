import { useEffect, useState } from 'react';

const initialBooking = {
  bookingDate: '',
  startTime: '09:00',
  endTime: '10:00',
  expectedAttendees: 1,
  purpose: '',
};

const BookingModal = ({ open, resource, onClose, onSubmit, submitting, canBook, user }) => {
  const [formData, setFormData] = useState(initialBooking);

  useEffect(() => {
    if (open) setFormData(initialBooking);
  }, [open]);

  if (!open || !resource) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({
      resourceId: resource.id,
      bookingDate: formData.bookingDate,
      startTime: formData.startTime,
      endTime: formData.endTime,
      purpose: formData.purpose,
      expectedAttendees: Number(formData.expectedAttendees),
    });
  };

  return (
    <div className="resource-modal__backdrop" role="dialog" aria-modal="true">
      <div className="resource-modal resource-modal--booking">
        <div className="resource-modal__header">
          <div>
            <h2>Book {resource.name}</h2>
            <p>{resource.location}</p>
          </div>
          <button type="button" className="resource-modal__close" onClick={onClose}>×</button>
        </div>

        {!canBook ? (
          <div className="booking-modal__notice">
            <strong>Sign in required</strong>
            <p>Please sign in with Google to submit a booking request for this resource.</p>
          </div>
        ) : (
          <form className="resource-form" onSubmit={handleSubmit}>
            <label>
              Booking Date *
              <input type="date" name="bookingDate" value={formData.bookingDate} onChange={handleChange} required />
            </label>
            <label>
              Expected Attendees *
              <input type="number" name="expectedAttendees" min="1" value={formData.expectedAttendees} onChange={handleChange} required />
            </label>
            <label>
              Start Time *
              <input type="time" name="startTime" value={formData.startTime} onChange={handleChange} required />
            </label>
            <label>
              End Time *
              <input type="time" name="endTime" value={formData.endTime} onChange={handleChange} required />
            </label>
            <label className="resource-form__full">
              Purpose *
              <textarea name="purpose" value={formData.purpose} onChange={handleChange} rows="3" required placeholder="Describe why you need this resource..." />
            </label>
            <div className="resource-form__full booking-modal__meta">
              <span>Requested by: {user?.name || user?.email}</span>
              <span>Status: Pending approval</span>
            </div>
            <div className="resource-form__actions resource-form__full">
              <button type="button" className="resource-card__btn" onClick={onClose}>Cancel</button>
              <button type="submit" className="resource-card__btn resource-card__btn--primary" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Booking'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default BookingModal;
