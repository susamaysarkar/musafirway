#!/usr/bin/env node
/**
 * MusafirWay — Unified Production Entry File (Hostinger Managed Node.js Web Apps)
 * Starts the compiled Express + Prisma API and serves the Vite SPA build from ./dist.
 */
process.env.NODE_ENV = process.env.NODE_ENV || 'production';
require('./backend/dist/server.js');
