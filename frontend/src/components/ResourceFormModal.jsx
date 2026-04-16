import { useEffect, useState } from 'react';

const emptyForm = {
  name: '',
  type: 'LECTURE_HALL',
  capacity: '',
  location: '',
  status: 'ACTIVE',
  imageUrl: '',
  availabilityWindows: 'Mon-Fri 08:00-17:00',
  description: '',
  featured: false,
};

const ResourceFormModal = ({ open, onClose, onSubmit, editingResource, submitting }) => {
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    if (editingResource) {
      setFormData({
        name: editingResource.name || '',
        type: editingResource.type || 'LECTURE_HALL',
        capacity: editingResource.capacity || '',
        location: editingResource.location || '',
        status: editingResource.status || 'ACTIVE',
        imageUrl: editingResource.imageUrl || '',
        availabilityWindows: editingResource.availabilityWindows?.join(', ') || '',
        description: editingResource.description || '',
        featured: Boolean(editingResource.featured),
      });
    } else {
      setFormData(emptyForm);
    }
  }, [editingResource, open]);

  if (!open) return null;

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({
      ...formData,
      capacity: formData.capacity ? Number(formData.capacity) : null,
      availabilityWindows: formData.availabilityWindows
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    });
  };

  return (
    <div className="resource-modal__backdrop" role="dialog" aria-modal="true">
      <div className="resource-modal">
        <div className="resource-modal__header">
          <div>
            <h2>{editingResource ? 'Edit Resource' : 'Add New Resource'}</h2>
            <p>Register a new facility or asset to the campus catalogue.</p>
          </div>
          <button type="button" className="resource-modal__close" onClick={onClose}>×</button>
        </div>

        <form className="resource-form" onSubmit={handleSubmit}>
          <label>
            Resource Name *
            <input name="name" value={formData.name} onChange={handleChange} required placeholder="e.g. Auditorium A1" />
          </label>

          <label>
            Resource Type *
            <select name="type" value={formData.type} onChange={handleChange}>
              <option value="LECTURE_HALL">Lecture Hall</option>
              <option value="LAB">Lab</option>
              <option value="MEETING_ROOM">Meeting Room</option>
              <option value="EQUIPMENT">Equipment</option>
              <option value="LIBRARY">Library</option>
              <option value="SPORTS_FACILITY">Sports Facility</option>
              <option value="OTHER">Other</option>
            </select>
          </label>

          <label>
            Capacity (Optional)
            <input name="capacity" value={formData.capacity} onChange={handleChange} type="number" min="1" placeholder="e.g. 150" />
          </label>

          <label>
            Location Area *
            <input name="location" value={formData.location} onChange={handleChange} required placeholder="e.g. Computing Block, 1st Floor" />
          </label>

          <label className="resource-form__full">
            Image URL or Public Path
            <input name="imageUrl" value={formData.imageUrl} onChange={handleChange} placeholder="/campus_lecture_hall.png or https://..." />
          </label>

          <label>
            Status *
            <select name="status" value={formData.status} onChange={handleChange}>
              <option value="ACTIVE">Active (Available)</option>
              <option value="OUT_OF_SERVICE">Out of Service</option>
            </select>
          </label>

          <label>
            Availability Windows
            <input name="availabilityWindows" value={formData.availabilityWindows} onChange={handleChange} placeholder="Mon-Fri 08:00-17:00, Sat 09:00-13:00" />
          </label>

          <label className="resource-form__full">
            Description
            <textarea name="description" value={formData.description} onChange={handleChange} rows="3" placeholder="Short description for users..." />
          </label>

          <label className="resource-form__checkbox resource-form__full">
            <input type="checkbox" name="featured" checked={formData.featured} onChange={handleChange} />
            Mark as featured resource
          </label>

          <div className="resource-form__actions resource-form__full">
            <button type="button" className="resource-card__btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="resource-card__btn resource-card__btn--primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Resource'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResourceFormModal;
