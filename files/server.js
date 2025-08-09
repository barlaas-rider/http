const http = require('http');
const { handleLogin, handleProfile, handleLogout } = require('./routes');

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/login') return handleLogin(req, res);
  if (req.method === 'GET' && req.url === '/profile') return handleProfile(req, res);
  if (req.method === 'POST' && req.url === '/logout') return handleLogout(req, res);

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ message: 'Not found' }));
});

server.listen(8080, () => {
  console.log('Server running on port 8080');
});
