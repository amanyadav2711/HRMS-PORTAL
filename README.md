# HRMS Portal

## Build on Docker Desktop

Use Linux containers and Docker Compose. The stack runs the React frontend on Nginx, the five Java services, MySQL and Zipkin. The frontend proxies API requests to the gateway on the same origin. MySQL initializes both application databases on its first start and stores them in a named volume.

Copy `.env.example` to `.env`. Set your Docker Hub namespace, a release tag, and a strong random database password. Keep this file private. On the build machine run:

```sh
docker compose build
docker compose up -d --wait
docker compose ps
```

Open http://localhost:8088. Eureka may take a little longer to discover the services. New databases start empty. Existing workstation records require a separate database backup and restore.

## Publish the release

Log in to your Docker Hub account. Create repositories in your namespace for hrms-frontend, hrms-gateway, hrms-config, hrms-discovery, hrms-attendance, hrms-payroll and hrms-database. After building with that namespace and tag, publish the seven project images:

```sh
docker login
docker compose push frontend gateway config discovery attendance payroll database
```

Zipkin uses its upstream image. If you change the namespace or tag after building, rerun the build to apply the new tags.

## Run on EC2

Use a Linux x86-64 EC2 instance for images built on an amd64 host. Install Docker Engine with the Compose plugin and start the Docker daemon. Copy compose.yaml and .env.example into one directory. Create a private .env in that directory with the published namespace and release tag and your deployment database password. Keep this password stable for an initialized volume. For private repositories, sign in to Docker Hub on EC2.

```sh
chmod 600 .env
docker compose pull
docker compose up -d --no-build --wait
docker compose ps
```

The default bind address is loopback. To preview real HR data privately, keep the application ports closed in the EC2 security group, allow SSH from your IP, and forward the UI from your workstation:

```sh
ssh -L 8088:127.0.0.1:8088 -i /path/to/key.pem ec2-user@YOUR_EC2_HOST
```

Open http://localhost:8088 on your workstation. Use the login user for your chosen EC2 image. The current application does not enforce a login session for its business APIs. Put authentication and HTTPS in front of it before allowing public access. Only the frontend publishes a host port. Do not remove the MySQL volume when redeploying.
