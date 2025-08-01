import Hapi from '@hapi/hapi';
import { Client } from 'cassandra-driver';

const init = async () => {
  const server = Hapi.server({
    port: 4000,
    host: 'localhost',
    routes: {
      cors: {
        origin: ['*'],
        credentials: true
      }
    }
  });

  const cassandraClient = new Client({
    contactPoints: ['scylla-node1', 'scylla-node2', 'scylla-node3'],
    localDataCenter: 'datacenter1',
    keyspace: 'titc'
  });

  try {
    await cassandraClient.connect();
    console.log('Connected to ScyllaDB cluster');
  } catch (error) {
    console.error('Failed to connect to ScyllaDB:', error);
  }

  server.route({
    method: 'GET',
    path: '/',
    handler: (request, h) => {
      return {
        message: 'Team In The Cloud Backend API',
        status: 'running',
        database: cassandraClient.getState().getConnectedHosts().length > 0 ? 'connected' : 'disconnected'
      };
    }
  });

  server.route({
    method: 'GET',
    path: '/health',
    handler: async (request, h) => {
      try {
        const result = await cassandraClient.execute('SELECT now() FROM system.local');
        return {
          status: 'healthy',
          database: 'connected',
          timestamp: result.rows[0]['system.now()']
        };
      } catch (error) {
        return h.response({
          status: 'unhealthy',
          database: 'disconnected',
          error: error.message
        }).code(503);
      }
    }
  });

  await server.start();
  console.log('Server running on %s', server.info.uri);
};

process.on('unhandledRejection', (err) => {
  console.log(err);
  process.exit(1);
});

init();