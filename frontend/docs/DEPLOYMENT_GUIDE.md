# Deployment guide

## Local prerequisites and startup order

Frontend: Node 22.12+ and npm. Backend source declares Java 21, Spring Boot 4.1.2 and Spring Cloud 2025.1.5. Dependency resolution/startup was not run as part of frontend verification. Use Maven available in your environment (only Config Server includes a wrapper).

1. Review backend configuration privately. Supply the existing attendance/payroll MySQL databases on port 3306 with appropriate local credentials. Never put those credentials in frontend environment variables. Existing ddl-auto=update can alter schemas on startup; use a disposable demonstration database or your normal backup/change process.
2. Start the configured Zipkin collector on 9411 if tracing is required. The frontend neither starts nor checks it automatically.
3. Start backend/hrmseurekaserver (8761), then backend/hrmsconfigserver (8888, native profile and registration with Eureka).
4. Start backend/hrmsattendanceservice (8081), backend/hrmspayroll (8082; registered name hrmspayrollservice), then backend/hrmsapigateway (8080). In each directory, use your IDE run configuration or `mvn spring-boot:run`. Wait for registration before business calls.
5. The approved employee route is centralized in Config Server resources. Restart Config Server and Gateway after loading that change; a running gateway does not prove configuration has refreshed.
6. In frontend, run `npm ci` then `npm run dev`, and open http://localhost:5173. Check gateway explicitly, then load employees, attendance and payroll. Use known disposable records for any writes.

This guide describes startup; no backend process, migration or live mutation was run by the frontend task.

## Environment boundary

`API_GATEWAY_TARGET=http://localhost:8080` is consumed only by the Vite development server. `VITE_API_GATEWAY_ORIGIN=` uses same-origin requests; an optional gateway origin needs correctly configured CORS. Never include /api, /v1, a password, query or fragment in the origin. Every VITE value is public and embedded at build time. Do not copy backend properties into dist or public.

## Production build and hosting

Run `npm ci`, `npm run lint`, `npm test`, `npm run test:e2e`, then `npm run build`. Deploy only dist/ to a static host behind your chosen reverse proxy. No production deployment has been performed. `npm run preview` previews assets locally; the Vite development proxy is not a production API solution.

Illustrative Nginx routing inside an HTTPS server block (replace root and upstream with deployment values):

```nginx
root /srv/hrms/dist;
index index.html;
location = /v1 { proxy_pass http://gateway:8080; }
location /v1/ { proxy_pass http://gateway:8080; }
location = /actuator/health { proxy_pass http://gateway:8080; }
location /assets/ {
    try_files $uri =404;
    add_header Cache-Control "public, max-age=31536000, immutable";
}
location = /index.html { add_header Cache-Control "no-cache"; }
location / { try_files $uri $uri/ /index.html; }
```

No trailing URI on proxy_pass: preserve /v1 paths. Handle API routes before SPA fallback so a failed API cannot return index.html with status 200. Forward appropriate host/request metadata according to proxy policy. Configure TLS, compression, logs without sensitive request bodies and cache invalidation. Do not expose arbitrary actuator/configuration endpoints. Explorer dashboard links are intentionally local development links; replace only with approved deployment URLs.

## Security and operational limits

This backend verifies credentials without establishing authentication sessions or authorization. A frontend login screen cannot fix that. Keep demonstrations in an appropriate trusted environment; public access to HR/payroll data requires a separately authorized backend security design. No security implementation was changed.

Lists are unpaginated from the server; UI paging does not limit downloaded data. Backend timestamps have no explicit timezone; agree one before adding company today metrics. INR is the display convention, not a currency field supplied by the DTO. Mark paid updates payroll status, not a payment provider.

3D is optional and lazy (~249 kB gzip); business workflows and static architecture work without WebGL. Test target mobile hardware before enabling it by default. Live workflows, deployment CORS/history routing, authorization and actual device performance remain deployment acceptance tasks.

## Smoke checks after deployment

Refresh /employees and /payroll/generate directly. Check gateway health without inferring downstream health. Load each list and a known monthly summary; inspect API URLs/status/content types. On disposable data only, verify employee create/edit, check-in/out, payroll generation, pending update/delete and paid locking; compare amounts against backend responses. Confirm dependency failures remain errors. Test keyboard dialogs, light/dark, narrow layouts, reduced motion and 2D recovery. Check records before repeating ambiguous mutations.
