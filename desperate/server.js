const http = require('http');

const sessionStore = {};

function generateSessionId() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

function parseCookies(req) {
  const list = {};
  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) return list;

  cookieHeader.split(';').forEach(cookie => {
    let parts = cookie.split('=');
    list[parts[0].trim()] = decodeURIComponent(parts[1]);
  });

  return list;
}

const server = http.createServer((req, res) => {
  const cookies = parseCookies(req);
  const sessionId = cookies.sessionId;
  const session = sessionId && sessionStore[sessionId] ? sessionStore[sessionId] : {};

  if (req.method === 'POST' && req.url === '/login') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const { username, password } = JSON.parse(body);
      const users = [{ id: 1, username: 'user1', password: 'password1' }];

      const user = users.find(u => u.username === username && u.password === password);
      if (!user) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ message: 'Invalid credentials' }));
      }

      const newSessionId = generateSessionId();
      sessionStore[newSessionId] = { id: user.id, username: user.username };

      res.setHeader('Set-Cookie', `sessionId=${newSessionId}; HttpOnly; Max-Age=86400`);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'Login successful', user: sessionStore[newSessionId] }));
    });
    return;
  }

  if (req.method === 'GET' && req.url === '/profile') {
    if (!session.id) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ message: 'Unauthorized' }));
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ message: 'Profile accessed', user: session }));
  }

  if (req.method === 'POST' && req.url === '/logout') {
    if (sessionId) {
      delete sessionStore[sessionId];
      res.setHeader('Set-Cookie', `sessionId=; HttpOnly; Max-Age=0`);
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ message: 'Logout successful' }));
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ message: 'Not found' }));
});

server.listen(8080, () => {
  console.log('Server running on port 8080');
});




















