# Smart Campus Group 426 - Updated Resources Module

This updated ZIP includes a full **Facilities & Assets Catalogue** module with:

- Admin resource management (add, edit, delete)
- User resource browsing with search and filters
- Booking request submission
- Admin booking review
- Usage analytics for top resources and peak booking hours
- UI styled to match the existing Smart Campus home page theme

## Frontend routes
- `/` - Home page
- `/resources` - Facilities & Assets Catalogue
- `/bookings` - My bookings / admin booking management
- `/admin` - Existing admin panel

## Backend API added
- `GET /api/resources`
- `GET /api/resources/{id}`
- `POST /api/resources` (ADMIN)
- `PUT /api/resources/{id}` (ADMIN)
- `DELETE /api/resources/{id}` (ADMIN)
- `GET /api/resources/analytics/overview` (ADMIN)
- `POST /api/bookings`
- `GET /api/bookings/me`
- `GET /api/bookings` (ADMIN)
- `PATCH /api/bookings/{id}/status` (ADMIN)

## Notes
- Seed sample resources are included automatically on first run.
- Update `backend/src/main/resources/application.properties` or create `application-local.properties` with your MongoDB and OAuth values.
