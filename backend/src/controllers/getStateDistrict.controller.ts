import { DistrictState } from "../models/districtState.model"
import { ApiResponse } from "../utils/handlers"
import { Response,Request } from "express"

export const getStateDistrictsData = async (_: Request, res: Response) => {
   let data = await DistrictState.find()

   if (!data || data.length === 0) {
      try {
         const json = require('../districts-States.json')
         await DistrictState.create({ apiData: json })
         data = await DistrictState.find()
      } catch (err: any) {
         return res.status(500).json({ message: err.message || 'Failed to seed district/state data' })
      }
   }

   return ApiResponse(res, 200, 'Data fetched successfully', data)
}