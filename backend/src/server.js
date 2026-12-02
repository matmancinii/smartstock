const app = require('./app');

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => console.log(`SmartStock API em http://localhost:${PORT}  |  Swagger: http://localhost:${PORT}/api/docs`));
}

module.exports = app; // usado pelo Vercel (@vercel/node)
