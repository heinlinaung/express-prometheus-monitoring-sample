# Express.js Prometheus Monitoring Sample

This project is a sample Express.js application with Prometheus monitoring integration, featuring memory testing capabilities and Docker support.

## Features

- 📊 **Prometheus Metrics**: Built-in metrics collection and exposure
- 🧠 **Memory Testing**: Load testing with 100MB memory allocation
- 🔍 **Server Status**: Health check and server information
- 🐳 **Docker Support**: Production-ready containerization with Node.js 22
- 📡 **API Endpoints**: RESTful item management with CRUD operations

## Prerequisites

- Node.js 22.x or higher (Node.js 14.x minimum for local development)
- npm (Node package manager)
- Docker (optional, for containerized deployment)
- Postman (optional, for testing API endpoints)

## Setup

### Local Development

1. Clone the repository:
   ```bash
   git clone https://github.com/heinlinaung/express-prometheus-monitoring-sample
   cd express-prometheus-monitoring-sample
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### Docker Deployment

1. Build the Docker image:
   ```bash
   docker build -t express-prometheus-monitoring:latest .
   ```

2. Run the container:
   ```bash
   docker run -p 3000:3000 express-prometheus-monitoring:latest
   ```

   For multi-platform builds (e.g., for EKS):
   ```bash
   docker buildx build --platform linux/amd64 -t express-prometheus-monitoring:latest .
   ```

## Running the Application

### Local Development
To run the application locally, use the following command:

```bash
npm start
```

### Docker
To run the containerized application:

```bash
docker run -p 3000:3000 express-prometheus-monitoring:latest
```

The application will start and be available at `http://localhost:3000`.

## API Endpoints

The following endpoints are available:

### Core Endpoints
- `GET /`: Root endpoint - Returns welcome message
- `GET /server-status`: Server health and status information
- `GET /memory-test`: Memory load test (allocates ~100MB, responds after 15 seconds with averaged metrics)

### Item Management (CRUD)
- `POST /items`: Create a new item
- `GET /items/{item_id}`: Retrieve an item
- `PUT /items/{item_id}`: Update an item
- `DELETE /items/{item_id}`: Delete an item

### Monitoring
- `GET /metrics`: Prometheus metrics endpoint

### Memory Test Details
The `/memory-test` endpoint:
- 🧠 Allocates approximately 100MB of memory
- ⏱️ Samples memory usage every second for 15 seconds
- 📊 Returns averaged memory statistics over the test period
- 🧹 Automatically cleans up allocated memory after testing
- 📈 Provides initial, average, and final memory states

## Testing with Postman

A Postman collection is provided for testing all API endpoints. To use it:

1. Open Postman
2. Click on "Import" and select the `express-postman-collection.json` file
3. The collection "Express Metrics App" will be added to your Postman workspace
4. You can now use the requests to test each endpoint

### Available Postman Requests
- **Root**: Test the welcome endpoint
- **Server Status**: Check server health
- **Memory Test**: Run memory load test (takes 15 seconds)
- **Create Item**: Add new items
- **Get Item**: Retrieve items by ID
- **Update Item**: Modify existing items
- **Delete Item**: Remove items
- **Get Metrics**: View Prometheus metrics

## Monitoring

### Prometheus Metrics
The application exposes Prometheus metrics at the `/metrics` endpoint. You can configure your Prometheus server to scrape these metrics for monitoring.

**Available Metrics:**
- HTTP request duration histogram
- Default Node.js metrics (memory, CPU, event loop, etc.)
- Custom application metrics

### Memory Monitoring
Use the `/memory-test` endpoint to:
- Test application behavior under memory load
- Monitor memory allocation and cleanup
- Validate garbage collection performance
- Generate metrics for capacity planning

## Docker Configuration

The included Dockerfile provides:
- **Base Image**: Node.js 22 Alpine for minimal size
- **Multi-stage Build**: Optimized production image
- **Security**: Non-root user execution
- **Health Check**: Built-in container health monitoring
- **Platform Support**: Compatible with linux/amd64 (EKS ready)

## Development

If you want to make changes to the project:

1. Make your changes to the `app.js` file or other relevant files
2. Restart the application to see your changes:
   ```bash
   npm start
   ```

### File Structure
```
├── app.js                           # Main application file
├── package.json                     # Dependencies and scripts
├── Dockerfile                       # Docker container configuration
├── .dockerignore                    # Docker build exclusions
├── express-postman-collection.json  # Postman API tests
└── README.md                        # This file
```

## Troubleshooting

If you encounter any issues:

1. **Check Node.js version** (22.x recommended, 14.x minimum):
   ```bash
   node --version
   ```

2. **Reinstall dependencies**:
   ```bash
   npm install
   ```

3. **Verify application startup**:
   ```bash
   npm start
   ```

4. **Docker issues**:
   ```bash
   # Check if Docker is running
   docker --version
   
   # Rebuild image if needed
   docker build -t express-prometheus-monitoring:latest .
   ```

5. **Memory test taking too long**: The `/memory-test` endpoint intentionally takes 15 seconds to complete

6. **Port conflicts**: Ensure port 3000 is available or modify the port in `app.js`

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
