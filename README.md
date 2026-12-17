## Quickstart

Once you have the necessary programs.
In bash/powershell navigate to the /Databas_API/ folder and type:
```bash
Docker compose up -d --build
```
To start the docker image and then:
```bash
docker compose --profile simulator up -d --build
```
To start the simulators. This is only necessary the first time, next time you can instead type:
```bash
docker compose --profile simulator up -d
```
To start both the api and simulators.

In order to stop the api and simulators type:
```bash
docker compose --profile simulator down
```

Then navigate to the webbapp/frontend/ folder and type:
```bash
npm run dev
```
to start the development server on http://localhost:5173

To close it press Ctrl+C (in bash)


# Sensor Monitoring System

A sensor monitoring application consisting of a web frontend, backend API, PostgreSQL database and sensor simulator. The system collects sensor readings and makes them available through the web application.

## Project Structure

```text
MyProject/
├── webapp/                 # Frontend (Vite)
│   ├── src/
│   ├── public/
│   ├── .env.development
│   ├── .env.production
│   └── package.json
│
├── Databas_API/
│   ├── api/                # Backend API
│   ├── simulator/          # Sensor simulator
│   ├── compose.yaml        # Docker configuration
│   └── .env                # Backend environment variables
│
├── .gitignore
└── README.md
```

## Requirements

Make sure the following software is installed:

- [Git](https://git-scm.com/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine with Compose)
- [Node.js and npm](https://nodejs.org/)
- A code editor (e.g. [Visual Studio Code](https://code.visualstudio.com/))

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd SB_docker-api_and_webb
```

### 2. Configure environment variables

Configure the frontend environment in `webapp/.env.development`:

```env
VITE_API_URL=http://localhost:8080
```

Configure the backend and database environment variables in `Databas_API/.env`, according to the requirements in `compose.yaml`.

For now you can simply remode the '.example' from '.env.example' in the Databas_API/ folder.

Make sure you use appropriate credentials and API tokens.

### 3. Start the backend and database

Navigate to the Docker directory:

```bash
cd Databas_API
```

Build and start the services:

```bash
docker compose up -d --build
```

To start the simulators.

```bash
docker compose --profile simulator up -d --build
```
Check that the containers are running:

```bash
docker compose ps
```

To view logs:

```bash
docker compose logs -f
```

To stop the services:

```bash
docker compose --simulator down
```

To stop the services and remove the database volume (WARNING: deletes persisted database data if the volume is removed):

```bash
docker compose down -v
```

### 4. Start the frontend

Open a new terminal and navigate to the frontend:

```bash
cd webapp
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend should now be available at:

http://localhost:5173

### 5. Production build

To create a production build of the frontend:

```bash
cd webapp
npm run build
```

The generated files will be available in `webapp/dist/`. For now this uses a demo build with static number and no active simulation

## Development

- **Frontend:** React/Vite application.
- **Backend:** API responsible for handling sensor data.
- **Database:** PostgreSQL stores sensor information and readings.
- **Simulator:** Generates sensor readings for testing and development.

The frontend communicates with the backend using the API URL configured in its environment file.

## Notes

- Keep passwords, API tokens and other secrets out of Git.
- Do not commit `node_modules/`, build output or database storage.
- Use `.env.development` for local frontend development and `.env.production` for production configuration.
- Make sure Docker is running before starting the backend services.
