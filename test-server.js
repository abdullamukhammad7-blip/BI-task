const http = require('http');
const server = http.createServer((req, res) => {
  res.writeHead(200);
  res.end('Hello');
});
server.listen(4000, '127.0.0.1', () => {
  console.log('Server running on 4000');
});
