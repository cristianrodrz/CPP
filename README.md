# px-user-management

## Prerequisites

- Docker Desktop
- Git

## Getting Started

1. Clone the repository
```bash
git clone <repository-url>
cd px-user-management
```

2. Create a `.env` file in the root directory with the following variables:
```env
MYSQL_ROOT_PASSWORD=your_root_password
MYSQL_DATABASE=your_database_name
BACKEND_URL=http://localhost

```

3. Start the application using Docker Compose
```bash
docker compose up -d
```

This will start:
- MySQL database on port 3307
- Spring Boot backend on port 8081
- Vue frontend on port 5173

4. Verify the application is running by visiting:
```
http://localhost:3307 - db - HeidiSQL for connection
http://localhost:8081 - backend
http://localhost:5173 - frontend
```

5. Access the API documentation
```
http://localhost:8081/swagger-ui/index.html
```

## Stopping the Application

To stop all containers:
```bash
docker compose down
```

To stop and remove volumes:
```bash
docker compose down -v
```

## Attaching VSCode to the backend container

1. Install the official Docker extension.

![alt text](dockerExtension.png)

2. Click the `Attach Visual Studio Code` on the `openjdk` container.

![alt text](image.png)

> Note: Feel free to use any other IDE of you choice
