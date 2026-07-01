import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import { json, urlencoded } from 'express';
import { authRouter } from './controllers/auth.controller';
import { warehouseRouter } from './controllers/warehouse.controller';
import { auditRouter } from './controllers/audit.controller';
import { reportRouter } from './controllers/report.controller';
import { errorHandler } from './middlewares/error.middleware';
import { requestLogger } from './middlewares/logging.middleware';
import swaggerDocument from './docs/swagger.json';

dotenv.config();

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(json());
app.use(urlencoded({ extended: true }));
app.use(morgan('combined'));
app.use(requestLogger);

app.use('/api/auth', authRouter);
app.use('/api/warehouses', warehouseRouter);
app.use('/api/audits', auditRouter);
app.use('/api/reports', reportRouter);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use(errorHandler);

const port = process.env.API_PORT ? Number(process.env.API_PORT) : 4000;
app.listen(port, () => {
  console.log(`FreshAudit backend listening on port ${port}`);
});
