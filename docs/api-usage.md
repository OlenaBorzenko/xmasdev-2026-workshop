# Dispatch scoring API

`POST /api/dispatch/score` accepts a JSON `dispatch` string. Each token consists
of an action (`L`, `H`, `R`, `T`, or `S`), a positive count, and a grade
(`A`–`E`). Separate multiple tokens with hyphens.

```http
POST /api/dispatch/score
Content-Type: application/json

{"dispatch":"L4B"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"dispatch":"L4B","score":4.8}
```

An invalid dispatch is rejected:

```http
POST /api/dispatch/score
Content-Type: application/json

{"dispatch":"L0A"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/problem+json

{"type":"https://tools.ietf.org/html/rfc9110#section-15.5.1","title":"One or more validation errors occurred.","status":400,"errors":{"dispatch":["Use action, positive count, and grade tokens separated by hyphens."]}}
```
