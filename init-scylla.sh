#!/bin/bash

echo "Waiting for ScyllaDB cluster to be ready..."
sleep 30

echo "Creating keyspace and tables..."
docker exec -it scylla-node1 cqlsh -e "
CREATE KEYSPACE IF NOT EXISTS titc
WITH replication = {
  'class': 'SimpleStrategy',
  'replication_factor': 3
};

USE titc;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  username text,
  email text,
  created_at timestamp
);

CREATE TABLE IF NOT EXISTS teams (
  id UUID PRIMARY KEY,
  name text,
  description text,
  created_at timestamp
);

CREATE TABLE IF NOT EXISTS team_members (
  team_id UUID,
  user_id UUID,
  role text,
  joined_at timestamp,
  PRIMARY KEY (team_id, user_id)
);
"

echo "ScyllaDB initialization complete!"