import { NavLink } from 'react-router-dom';

const sidebarItems = [
  { label: 'Facilities & Assets', to: '/resources', icon: '▦' },
  { label: 'Bookings', to: '/bookings', icon: '🗓' },
  { label: 'Incidents', to: '/resources#incidents', icon: '⚠' },
  { label: 'Notifications', to: '/resources#notifications', icon: '🔔' },
];

const ResourcesSidebar = () => {
  return (
    <aside className="resources-shell__sidebar">
      <div className="resources-brand">
        <div className="resources-brand__logo">⌘</div>
        <div>
          <div className="resources-brand__title">SmartOps</div>
          <div className="resources-brand__subtitle">Campus Hub</div>
        </div>
      </div>

      <nav className="resources-side-nav">
        {sidebarItems.map((item) => (
          <NavLink
            key={item.label}
            to={item.to}
            className={({ isActive }) => `resources-side-nav__item${isActive ? ' is-active' : ''}`}
          >
            <span className="resources-side-nav__icon" aria-hidden="true">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default ResourcesSidebar;
