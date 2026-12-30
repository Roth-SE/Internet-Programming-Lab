// The e2e tests start the real app, with a smaller database and no query log
process.env.NODE_ENV = 'test';
process.env.SEED_BOOKS = '300';
process.env.LOG_QUERIES = 'false';
