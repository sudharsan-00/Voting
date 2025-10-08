import type { UserModel, AdminModel } from "./utils/types.util";

declare global {
   namespace Express {
      interface Request {
         data: UserModel | AdminModel
      }
   }
}