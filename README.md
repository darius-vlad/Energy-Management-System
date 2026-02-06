# Full Stack Microservice Application

This project is a complete full-stack application featuring a microservice-based backend built with Spring Boot, a reactive frontend built with React (Vite), and all services containerized with Docker. Traefik is used as a modern reverse proxy to manage routing and act as an API gateway.

## Tech Stack

-   **Backend**: Java, Spring Boot
-   **Frontend**: React, TypeScript, Vite
-   **Databases**: PostgreSQL (one instance per microservice)
-   **API Gateway / Reverse Proxy**: Traefik
-   **Containerization**: Docker & Docker Compose

## Prerequisites

Before you begin, ensure you have the following installed on your system:
-   **Docker** and **Docker Compose**: For running the containerized services.
-   **Java and Maven**: For building the backend microservices.
-   **Node.js and npm**: For building the frontend application.
-   **Git**: For cloning the repository.

## Getting Started

Follow these steps to build the required Docker images and run the entire application stack.

### Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd <your-project-directory>
```

### Step 2: Build the Backend Microservice Images

You must build a Docker image for each of the three backend services.

#### 1. Build the User Service

```bash
# Navigate to the user microservice directory
cd path/to/your/user-microservice


# Build the Docker image
docker build -t user_backend .```


#### 2. Build the Device Service

```bash
# Navigate to the device microservice directory
cd path/to/your/device-microservice


# Build the Docker image
docker build -t device_backend .
```

#### 3. Build the Auth Service

```bash
# Navigate to the auth microservice directory
cd path/to/your/auth-microservice

# Build the Docker image
docker build -t auth_backend .
```

### Step 3: Build the Frontend Image

Next, build the Docker image for the React frontend application.

```bash
# Navigate to the frontend project directory
cd path/to/your/frontend

# Build the Docker image
docker build -t frontend_app .
```
> **Note:** Ensure the `Dockerfile` in the frontend directory is configured with the correct Node.js version for your project.

### Step 4: Run the Application

Once all four images (`user_backend`, `device_backend`, `auth_backend`, `frontend_app`) have been successfully built, you can start the entire application using Docker Compose.

Navigate back to the root directory of the project (where your `docker-compose.yml` file is located).

```bash
# From the root directory
docker-compose up -d
```
The `-d` flag runs the containers in detached mode. The first time you run this, it may take a few moments to download the Postgres and Traefik images and set up the database volumes.

## Usage

### Accessing the Services

Once the containers are running, you can access the various parts of the application:

-   **Frontend Application**: [http://localhost](http://localhost)
-   **Traefik Dashboard**: [http://localhost:8080](http://localhost:8080)
-   **User Service API**: `http://localhost/people/{...}`
-   **Device Service API**: `http://localhost/device/{...}`
-   **Auth Service API**: `http://localhost/auth/{...}`

### Accessing the Swagger API Documentation

The Swagger UI for each microservice is also exposed via Traefik:

-   **User Service Docs**: [http://localhost/people/swagger-ui/index.html](http://localhost/people/swagger-ui/index.html)
-   **Device Service Docs**: [http://localhost/device/swagger-ui/index.html](http://localhost/device/swagger-ui/index.html)
-   **Auth Service Docs**: [http://localhost/auth/swagger-ui/index.html](http://localhost/auth/swagger-ui/index.html)

### Stopping the Application

To stop all running containers, execute the following command in the root directory:

```bash
docker-compose down
```
This will stop and remove the containers and the network created by Docker Compose. Your database data will be preserved in the named volumes.

### Rebuilding a Service

If you make changes to one of the applications (e.g., the frontend), you must rebuild its Docker image (as shown in Step 2 or 3) and then restart your Docker Compose stack to apply the changes.

```bash
# Recreate the specific service that was updated
docker-compose up -d --force-recreate <service-name>

# Or, to be safe, restart the entire stack
docker-compose up -d --force-recreate
```