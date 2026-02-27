# Microservices: User and Cars

Two Node.js + Express microservices with MongoDB:
- `user-service`: manages `User` entity
- `cars-service`: manages `Car` entity and uses `userId` as owner

## Stack
- Node.js
- Express
- MongoDB (Mongoose)

## MongoDB Credentials
- Username: `admin`
- Password: `password`

## Seed Data (Init JSON)
- Users: `mongo-init/users.json`
- Cars: `mongo-init/cars.json`

Load seed data:
```bash
docker compose exec -T mongodb mongoimport --username admin --password password --authenticationDatabase admin --db userdb --collection users --file /seed/users.json --jsonArray --mode upsert --upsertFields _id
docker compose exec -T mongodb mongoimport --username admin --password password --authenticationDatabase admin --db carsdb --collection cars --file /seed/cars.json --jsonArray --mode upsert --upsertFields _id
```

## Project Structure
- `user-service`
- `cars-service`
- `docker-compose.yml`

## Run MongoDB
```bash
docker compose up -d
```

## Run User Service
```bash
cd user-service
cp .env.example .env
npm install
npm run dev
```

Runs on: `http://localhost:3001`

## Run Cars Service
```bash
cd cars-service
cp .env.example .env
npm install
npm run dev
```

Runs on: `http://localhost:3002`

## APIs

### User Service
- `POST /users`
- `GET /users`
- `GET /users/:id`
- `GET /users/:id/cars`
- `GET /health`

Example create user body:
```json
{
  "name": "Alice",
  "email": "alice@example.com"
}
```

### Cars Service
- `POST /cars`
- `GET /cars`
- `GET /cars/:id`
- `GET /cars/owner/:userId`
- `GET /health`

Example create car body:
```json
{
  "brand": "Toyota",
  "model": "Corolla",
  "year": 2020,
  "userId": "<user_object_id>"
}
```
# mms-api
