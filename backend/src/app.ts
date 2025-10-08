

import cookieParser from 'cookie-parser'
import express, { Request, Response, NextFunction } from 'express'
import getDetails from "./routes/getDetails.routes"
import loginRegister from "./routes/loginRegister.routes"
import candidates from "./routes/candidates.routes"
import users from "./routes/users.routes"
import query from "./routes/query.routes"
import cors from "cors"
const env = require('./utils/env');

const app = express();
app.use(express.json());

module.exports = { app };


const corsOptions = {
   origin: [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      env.localhostCORS,
      env.serverhostCORS
   ].filter(Boolean),
   methods: ['GET', 'POST', 'PATCH', 'DELETE'],
   allowedHeaders: ['Content-Type'],
};
app.use(cors(corsOptions))

app.use(cookieParser())


// GET details routes
app.use('/api/v1/admin', getDetails)
app.use('/api/v1/districts-and-states', getDetails)

//Login routes
app.use('/api/v1/auth', loginRegister)

//candidatelist routes
app.use('/api/v1/candidates/candidate-list', getDetails)
app.use('/api/v1/candidates/candidate-list', candidates)

// user routes
app.use('/:id/api/v1/user/profile', users)

//query route
app.use('/api/v1', query)

app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
   try {
      const status = err.statusCode || 500
      const message = err.message || 'Internal Server Error'
      console.error('Error:', status, message)
      return res.status(status).json({ message })
   } catch (error: any) {
      next(error)
   }
});

export { app }