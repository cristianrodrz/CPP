# px-user-management

## Prerequisites

- Docker Desktop
- Git
- OpenSSL

## Getting Started

1. Clone the repository
```bash
git clone <repository-url>
cd px-user-management
```

2. Generate private and public keys


```
openssl genpkey -algorithm RSA -out private.key -pkeyopt rsa_keygen_bits:2048
    
openssl rsa -pubout -in private.key -out public.key
```

3. Create a `.env` file in the root directory with the following variables:
```env
MYSQL_ROOT_PASSWORD=your_root_password
MYSQL_DATABASE=your_database_name
BACKEND_URL=http://localhost
PUBLIC_KEY_PATH=/spring-app/src/main/resources/public.key
PRIVATE_KEY_PATH=/spring-app/src/main/resources/private.key
FRONT_END_URL=http://localhost:8080/frontend

```

4. Start the application using Docker Compose
```bash
docker compose up -d
```

This will start:
- MySQL database on port 3307
- Spring Boot backend on port 8081
- Vue frontend on port 5173

5. Verify the application is running by visiting:
```
http://localhost:3307 - db - HeidiSQL for connection
http://localhost:8081 - backend
http://localhost:5173 - frontend
```

6. Access the API documentation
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
