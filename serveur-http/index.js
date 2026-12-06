import http from 'http';
import RequestRouter from './router/RequestRouter.js';

const router = new RequestRouter();

const server = http.createServer((req, res) => {
  const builder = router.route(req, res);
  builder.build();
});

server.listen(8080, () => {
  console.log('Server running on http://127.0.0.1:8080');
});
