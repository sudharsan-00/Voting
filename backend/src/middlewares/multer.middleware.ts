
import multer from 'multer'
import { Request } from 'express'
import fs from 'fs'
import path from 'path'

const storage = multer.diskStorage({
   destination: function (_req: Request, _file, cb) {
      const uploadDir = path.resolve(process.cwd(), 'public')
      try {
         if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true })
         }
      } catch (err) {
         return cb(err as any, uploadDir)
      }
      cb(null, uploadDir)
   },
   filename: function (_req: Request, file, cb) {
      cb(null, file.originalname)
   }
})

export const upload = multer({ storage })