const express = require('express');
const promClient = require('prom-client');

const app = express();
const port = 4444;

// Enable JSON parsing for incoming requests
app.use(express.json());

// Create a Registry to register the metrics
const register = new promClient.Registry();

// Add a default label which is added to all metrics
register.setDefaultLabels({
  app: 'express-prometheus-monitoring'
});

// Enable the collection of default metrics
promClient.collectDefaultMetrics({ register });

// Define custom metrics
const httpRequestDurationMicroseconds = new promClient.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'code'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10]
});

// Register the custom metrics
register.registerMetric(httpRequestDurationMicroseconds);

// In-memory storage for items
const items = {};

// Middleware to measure request duration
app.use((req, res, next) => {
  const start = process.hrtime();
  
  res.on('finish', () => {
    const duration = process.hrtime(start);
    const durationInSeconds = duration[0] + duration[1] / 1e9;
    
    httpRequestDurationMicroseconds
      .labels(req.method, req.route ? req.route.path : req.path, res.statusCode)
      .observe(durationInSeconds);
  });
  
  next();
});

app.get('/', (req, res) => {
  res.json({ message: 'Hello World' });
});

app.get('/server-status', (req, res) => {
  res.json({ message: 'NODEJS API is up and running.' });
});

app.post('/items', (req, res) => {
  const item = req.body;
  const itemId = Object.keys(items).length + 1;
  items[itemId] = item.name;
  res.json({ item_id: itemId, name: item.name, status: 'created' });
});

app.get('/items/:itemId', (req, res) => {
  const itemId = parseInt(req.params.itemId);
  if (!(itemId in items)) {
    return res.status(404).json({ detail: 'Item not found' });
  }
  res.json({ item_id: itemId, name: items[itemId] });
});

app.put('/items/:itemId', (req, res) => {
  const itemId = parseInt(req.params.itemId);
  if (!(itemId in items)) {
    return res.status(404).json({ detail: 'Item not found' });
  }
  const item = req.body;
  items[itemId] = item.name;
  res.json({ item_id: itemId, name: item.name, status: 'updated' });
});

app.delete('/items/:itemId', (req, res) => {
  const itemId = parseInt(req.params.itemId);
  if (!(itemId in items)) {
    return res.status(404).json({ detail: 'Item not found' });
  }
  delete items[itemId];
  res.json({ item_id: itemId, status: 'deleted' });
});

app.get('/memory-test', async (req, res) => {
  // Convert bytes to MB for better readability
  const formatBytes = (bytes) => Math.round((bytes / 1024 / 1024) * 100) / 100;
  
  // Get initial memory usage
  const initialMemory = process.memoryUsage();
  
  // Allocate around 50MB of memory
  const memoryLoad = [];
  const targetSizeMB = 50;
  const arraySize = (targetSizeMB * 1024 * 1024) / 8; // 8 bytes per number in array
  
  console.log(`Starting memory test - allocating ~${targetSizeMB}MB`);
  
  // Create large array to consume memory
  for (let i = 0; i < arraySize; i++) {
    memoryLoad.push(Math.random());
  }
  
  // Collect memory usage samples over 15 seconds
  const samples = [];
  const sampleInterval = 1000; // Sample every 1 second
  const totalDuration = 15000; // 15 seconds
  const totalSamples = totalDuration / sampleInterval;
  
  for (let i = 0; i < totalSamples; i++) {
    await new Promise(resolve => setTimeout(resolve, sampleInterval));
    
    const currentMemory = process.memoryUsage();
    samples.push({
      rss: formatBytes(currentMemory.rss),
      heapTotal: formatBytes(currentMemory.heapTotal),
      heapUsed: formatBytes(currentMemory.heapUsed),
      external: formatBytes(currentMemory.external),
      arrayBuffers: formatBytes(currentMemory.arrayBuffers),
      timestamp: new Date().toISOString()
    });
  }
  
  // Calculate averages
  const avgMemory = {
    rss: Math.round((samples.reduce((sum, sample) => sum + sample.rss, 0) / samples.length) * 100) / 100,
    heapTotal: Math.round((samples.reduce((sum, sample) => sum + sample.heapTotal, 0) / samples.length) * 100) / 100,
    heapUsed: Math.round((samples.reduce((sum, sample) => sum + sample.heapUsed, 0) / samples.length) * 100) / 100,
    external: Math.round((samples.reduce((sum, sample) => sum + sample.external, 0) / samples.length) * 100) / 100,
    arrayBuffers: Math.round((samples.reduce((sum, sample) => sum + sample.arrayBuffers, 0) / samples.length) * 100) / 100,
    unit: 'MB'
  };
  
  // Get final memory usage
  const finalMemory = process.memoryUsage();
  
  // Clean up allocated memory
  memoryLoad.length = 0;
  
  console.log(`Memory test completed - releasing ~${targetSizeMB}MB`);
  
  res.json({
    message: 'Memory usage test completed',
    testDuration: '15 seconds',
    memoryAllocated: `~${targetSizeMB}MB`,
    initialMemory: {
      rss: formatBytes(initialMemory.rss),
      heapTotal: formatBytes(initialMemory.heapTotal),
      heapUsed: formatBytes(initialMemory.heapUsed),
      external: formatBytes(initialMemory.external),
      arrayBuffers: formatBytes(initialMemory.arrayBuffers),
      unit: 'MB'
    },
    averageMemoryOver15Seconds: avgMemory,
    finalMemory: {
      rss: formatBytes(finalMemory.rss),
      heapTotal: formatBytes(finalMemory.heapTotal),
      heapUsed: formatBytes(finalMemory.heapUsed),
      external: formatBytes(finalMemory.external),
      arrayBuffers: formatBytes(finalMemory.arrayBuffers),
      unit: 'MB'
    },
    samplesCollected: samples.length,
    uptime: process.uptime(),
    completedAt: new Date().toISOString()
  });
});

app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (err) {
    res.status(500).end(err);
  }
});

app.listen(port, () => {
  console.log(`Express app listening at http://localhost:${port}`);
});