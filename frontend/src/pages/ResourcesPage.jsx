import { useEffect, useMemo, useState } from 'react';
import api from '../utils/axiosConfig';
import { useAuth } from '../context/AuthContext';
import ResourcesSidebar from '../components/ResourcesSidebar';
import ResourceCard from '../components/ResourceCard';
import ResourceFormModal from '../components/ResourceFormModal';
import BookingModal from '../components/BookingModal';

const emptyAnalytics = {
  totalResources: 0,
  activeResources: 0,
  outOfServiceResources: 0,
  totalBookings: 0,
  topResources: [],
  peakBookingHours: [],
};

const ResourcesPage = () => {
  const { user } = useAuth();
  const [resources, setResources] = useState([]);
  const [analytics, setAnalytics] = useState(emptyAnalytics);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [location, setLocation] = useState('');
  const [toast, setToast] = useState({ type: '', message: '' });
  const [resourceModalOpen, setResourceModalOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [editingResource, setEditingResource] = useState(null);
  const [selectedResource, setSelectedResource] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const canManage = user?.role === 'ADMIN';

  const showToast = (type, message) => {
    setToast({ type, message });
    window.clearTimeout(window.__resourceToastTimer);
    window.__resourceToastTimer = window.setTimeout(() => setToast({ type: '', message: '' }), 3000);
  };

  const fetchResources = async () => {
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (type !== 'ALL') params.type = type;
    if (status !== 'ALL') params.status = status;
    if (location.trim()) params.location = location.trim();

    const response = await api.get('/resources', { params });
    setResources(response.data || []);
  };

  const fetchAnalytics = async () => {
    if (!canManage) return;
    try {
      const response = await api.get('/resources/analytics/overview');
      setAnalytics(response.data || emptyAnalytics);
    } catch {
      setAnalytics(emptyAnalytics);
    }
  };

  useEffect(() => {
    fetchResources().catch(() => showToast('error', 'Failed to load resources'));
  }, [search, type, status, location]);

  useEffect(() => {
    fetchAnalytics();
  }, [canManage]);

  const stats = useMemo(() => ([
    { label: 'Total Resources', value: canManage ? analytics.totalResources : resources.length },
    { label: 'Active', value: canManage ? analytics.activeResources : resources.filter((r) => r.status === 'ACTIVE').length },
    { label: 'Out of Service', value: canManage ? analytics.outOfServiceResources : resources.filter((r) => r.status === 'OUT_OF_SERVICE').length },
    { label: 'Total Bookings', value: canManage ? analytics.totalBookings : 'Live' },
  ]), [analytics, canManage, resources]);

  const handleResourceSubmit = async (payload) => {
    try {
      setSubmitting(true);
      if (editingResource) {
        await api.put(`/resources/${editingResource.id}`, payload);
        showToast('success', 'Resource updated successfully');
      } else {
        await api.post('/resources', payload);
        showToast('success', 'Resource created successfully');
      }
      setResourceModalOpen(false);
      setEditingResource(null);
      await fetchResources();
      await fetchAnalytics();
    } catch (error) {
      showToast('error', error?.response?.data?.message || 'Unable to save resource');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (resource) => {
    const confirmed = window.confirm(`Delete ${resource.name}?`);
    if (!confirmed) return;
    try {
      await api.delete(`/resources/${resource.id}`);
      showToast('success', 'Resource deleted successfully');
      await fetchResources();
      await fetchAnalytics();
    } catch {
      showToast('error', 'Failed to delete resource');
    }
  };

  const handleBookingSubmit = async (payload) => {
    try {
      setSubmitting(true);
      await api.post('/bookings', payload);
      setBookingModalOpen(false);
      showToast('success', 'Booking request submitted successfully');
      await fetchAnalytics();
    } catch (error) {
      showToast('error', error?.response?.data?.message || 'Unable to submit booking');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="resources-shell">
      <ResourcesSidebar />

      <main className="resources-shell__content">
        <section className="resources-topbar">
          <input
            className="resources-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Global search... (e.g. Projector)"
          />
          <div className="resources-topbar__profile">
            <span className="resources-topbar__badge">{user ? user.role : 'Guest'}</span>
            <span className="resources-topbar__avatar">{user?.name?.[0] || 'G'}</span>
          </div>
        </section>

        <section className="resources-hero">
          <div>
            <h1>Facilities &amp; Assets Catalogue</h1>
            <p>Manage and monitor all bookable resources across the smart campus.</p>
          </div>
          {canManage && (
            <button type="button" className="resource-card__btn resource-card__btn--primary resources-add-btn" onClick={() => setResourceModalOpen(true)}>
              + Add Resource
            </button>
          )}
        </section>

        {toast.message && <div className={`toast toast--${toast.type}`}>{toast.message}</div>}

        <section className="resources-stat-grid">
          {stats.map((item) => (
            <article className="resources-stat-card" key={item.label}>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </article>
          ))}
        </section>

        <section className="resources-filters">
          <select value={type} onChange={(event) => setType(event.target.value)}>
            <option value="ALL">All Types</option>
            <option value="LECTURE_HALL">Lecture Hall</option>
            <option value="LAB">Lab</option>
            <option value="MEETING_ROOM">Meeting Room</option>
            <option value="EQUIPMENT">Equipment</option>
            <option value="LIBRARY">Library</option>
            <option value="SPORTS_FACILITY">Sports Facility</option>
            <option value="OTHER">Other</option>
          </select>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="OUT_OF_SERVICE">Out of Service</option>
          </select>
          <input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Filter by location" />
        </section>

        <section className="resource-grid">
          {resources.length > 0 ? resources.map((resource) => (
            <ResourceCard
              key={resource.id}
              resource={resource}
              canManage={canManage}
              onBook={(selected) => {
                setSelectedResource(selected);
                setBookingModalOpen(true);
              }}
              onEdit={(selected) => {
                setEditingResource(selected);
                setResourceModalOpen(true);
              }}
              onDelete={handleDelete}
            />
          )) : <div className="resources-empty">No resources found for the selected filters.</div>}
        </section>

        {canManage && (
          <section className="analytics-panel">
            <div className="analytics-card">
              <h2>Top Resources</h2>
              <ul>
                {analytics.topResources?.length ? analytics.topResources.map((item) => (
                  <li key={item.name}><span>{item.name}</span><strong>{item.count} bookings</strong></li>
                )) : <li><span>No booking data yet</span></li>}
              </ul>
            </div>
            <div className="analytics-card">
              <h2>Peak Booking Hours</h2>
              <ul>
                {analytics.peakBookingHours?.length ? analytics.peakBookingHours.map((item) => (
                  <li key={item.hour}><span>{item.hour}</span><strong>{item.count} requests</strong></li>
                )) : <li><span>No booking trends yet</span></li>}
              </ul>
            </div>
          </section>
        )}
      </main>

      <ResourceFormModal
        open={resourceModalOpen}
        onClose={() => {
          setResourceModalOpen(false);
          setEditingResource(null);
        }}
        onSubmit={handleResourceSubmit}
        editingResource={editingResource}
        submitting={submitting}
      />

      <BookingModal
        open={bookingModalOpen}
        resource={selectedResource}
        onClose={() => setBookingModalOpen(false)}
        onSubmit={handleBookingSubmit}
        submitting={submitting}
        canBook={Boolean(user)}
        user={user}
      />
    </div>
  );
};

export default ResourcesPage;
