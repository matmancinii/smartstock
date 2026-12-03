require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerDoc = require('./src/config/swagger');
const routes = require('./src/routes');
const { erro404, tratarErros } = require('./src/config/erros');

const app = express();
app.use(cors(), express.json());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));
app.use('/api', routes, erro404);
app.use(express.static('public'));
app.use(tratarErros);

const porta = process.env.PORT || 3000;
app.listen(porta, '0.0.0.0', () => console.log(`SmartStock em http://localhost:${porta} | Swagger em /api-docs`));
