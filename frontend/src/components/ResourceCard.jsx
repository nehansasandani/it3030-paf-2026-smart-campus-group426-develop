const formatType = (value = '') => value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());

const ResourceCard = ({ resource, canManage, onBook, onEdit, onDelete }) => {
  const statusClass = resource.status === 'ACTIVE' ? 'status-pill status-pill--active' : 'status-pill status-pill--out';

  return (
    <article className="resource-card">
      <div className="resource-card__image-wrap">
        <img
          src={resource.imageUrl || '/campus_lecture_hall.png'}
          alt={resource.name}
          className="resource-card__image"
        />
        <span className={statusClass}>{resource.status === 'ACTIVE' ? 'Active' : 'Out of Service'}</span>
        <span className="resource-card__tag">{formatType(resource.type)}</span>
      </div>

      <div className="resource-card__content">
        <h3>{resource.name}</h3>
        <ul className="resource-card__meta">
          <li>Capacity: {resource.capacity ? `${resource.capacity} people` : 'As needed'}</li>
          <li>{resource.location}</li>
          {resource.availabilityWindows?.[0] && <li>{resource.availabilityWindows[0]}</li>}
        </ul>
        <p className="resource-card__description">{resource.description || 'Bookable smart-campus resource.'}</p>
      </div>

      <div className="resource-card__actions">
        <button type="button" className="resource-card__btn resource-card__btn--primary" onClick={() => onBook(resource)}>
          Book Now
        </button>
        {canManage && (
          <>
            <button type="button" className="resource-card__icon-btn" onClick={() => onEdit(resource)} aria-label={`Edit ${resource.name}`}>
              ✎
            </button>
            <button type="button" className="resource-card__icon-btn resource-card__icon-btn--danger" onClick={() => onDelete(resource)} aria-label={`Delete ${resource.name}`}>
              🗑
            </button>
          </>
        )}
      </div>
    </article>
  );
};

export default ResourceCard;
