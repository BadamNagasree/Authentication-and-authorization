const dotenv = require('dotenv');
dotenv.config();

const app = require('./app');

const PORT = process.env.PORT || 5000;


app.listen(PORT, () => {
  console.log(`
  🚀 RBAC Auth Backend Server running on http://localhost:${PORT}
  🔒 Security Enabled: CORS, Helmet, express-rate-limit, JWT & bcrypt
  🔑 API Base URL: http://localhost:${PORT}/api
  `);
});
