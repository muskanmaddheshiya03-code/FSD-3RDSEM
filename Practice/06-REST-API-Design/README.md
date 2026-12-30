# Practice 06: REST API Design Best Practices

| Guideline | Good Example | Avoid |
|-----------|--------------|-------|
| Plural nouns for resources | `GET /api/students` | `GET /getAllStudents` |
| HTTP verbs for actions | `DELETE /api/students/:id` | `GET /api/deleteStudent?id=1` |
| Proper status codes | `201 Created`, `400`, `404`, `500` | Always returning `200 OK` |
| Filtering via query params | `GET /api/students?minAge=20` | Custom route per filter |
| Consistent JSON envelope | `{ success, data, message }` | Mixing raw arrays & strings |
