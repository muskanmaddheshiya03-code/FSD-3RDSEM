# Experiment 5 — Sample CRUD Responses

### `GET /items`
```json
{
  "success": true,
  "count": 2,
  "data": [
    { "id": 1, "name": "Notebook" },
    { "id": 2, "name": "Pen" }
  ]
}
```

### `POST /items` (`{ "name": "Laptop" }`)
```json
{
  "success": true,
  "message": "Item created",
  "data": { "id": 3, "name": "Laptop" }
}
```

### `PUT /items/1` (`{ "name": "Diary" }`)
```json
{
  "success": true,
  "message": "Item updated",
  "data": { "id": 1, "name": "Diary" }
}
```

### `DELETE /items/2`
```json
{
  "success": true,
  "message": "Item deleted",
  "data": { "id": 2, "name": "Pen" }
}
```
