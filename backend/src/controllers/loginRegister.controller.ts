import { Admin } from '../models/admin.model';
import bcrypt from "bcrypt";
import { Request, Response } from 'express';
import { addCookie, removeCookie } from '../utils/cookies.util';
import { User } from '../models/user.model';
import { uploadOnCloudinary } from '../utils/cloudinary.util';
import { ApiResponse, ApiError } from '../utils/handlers';
import { generateAccessToken } from "../utils/tokens.util";
import { Candidate } from '../models/candidate.model';

export const login = async (req: Request, res: Response) => {
   try {
      const { uniqueId, password } = req.body;
      if (!uniqueId || !password) {
         throw new ApiError(400, "Incomplete credentials");
      }

      const uniqueIdNumeric = Number(String(uniqueId).replace(/\D/g, ''));
      if (!Number.isFinite(uniqueIdNumeric)) {
         throw new ApiError(400, 'Invalid uniqueId format');
      }

      const userData = await User.findOne({ uniqueId: uniqueIdNumeric });
      if (userData) {
         const validatePassword = await bcrypt.compare(password, userData.password);
         if (!validatePassword) throw new ApiError(401, 'Either ID or password is incorrect');

         const accessToken = generateAccessToken(userData);
         const cook = addCookie(accessToken);
         return ApiResponse(res, 200, "User logged in successfully", { user: userData, accessToken }, cook);
      }

      const adminData = await Admin.findOne({ uniqueId: uniqueIdNumeric });
      if (!adminData) {
         throw new ApiError(400, "User with this ID does not exist");
      }

      const isMatch = await bcrypt.compare(password, adminData.password);
      if (!isMatch) {
         throw new ApiError(401, "Incorrect password");
      }

      const accessToken = generateAccessToken(adminData);
      const cookie = addCookie(accessToken);
      return ApiResponse(res, 200, 'Admin login successfully', { user: adminData, accessToken }, cookie);

   } catch (err: any) {
      console.error("Login Error:", err.message);
      return res.status(err.statusCode || 500).json({ message: err.message || "Error while login the user" });
   }
};

export const logout = async (_req: Request, res: Response) => {
   const clearCookies = removeCookie();
   return ApiResponse(res, 200, 'Logout successfully', null, null, clearCookies);
};

export const register = async (req: Request, res: Response) => {
   try {
      const { ...rest } = req.body;

      for (const i in rest) {
         const value = rest[i];
         if (typeof value === 'string' && value.trim().length === 0) {
            throw new ApiError(400, 'Required fields are mandatory');
         }
      }

      const uniqueIdNumeric = Number(String(rest.uniqueId).replace(/\D/g, ''));
      if (!Number.isFinite(uniqueIdNumeric)) throw new ApiError(400, 'Invalid uniqueId format');

      const existsUser = await User.findOne({ uniqueId: uniqueIdNumeric, voterId: rest.voterId });
      const isCandidate = await Candidate.findOne({ uniqueId: uniqueIdNumeric, voterId: rest.voterId });
      const isAdmin = await Admin.findOne({ uniqueId: uniqueIdNumeric });

      if (isAdmin) throw new ApiError(400, 'User cannot be registered');
      if (isCandidate) throw new ApiError(400, 'Candidate cannot register');
      if (existsUser) return res.status(400).json({ message: "User with this ID already exists" });

      const avatarFile = req.file?.path;
      let savedAvatar;
      if (avatarFile) {
         savedAvatar = await uploadOnCloudinary(avatarFile);
      }

      const user = await User.create({
         firstName: String(rest.firstName || '').toLowerCase(),
         avatar: savedAvatar?.url || "",
         lastName: String(rest.lastName || '').toLowerCase(),
         uniqueId: uniqueIdNumeric,
         voterId: String(rest.voterId || ''),
         password: await bcrypt.hash(rest.password, 10)
      });

      const accessToken = generateAccessToken(user);
      const cookie = addCookie(accessToken);

      return ApiResponse(res, 200, "User registered successfully", { user, accessToken }, cookie);

   } catch (error: any) {
      console.error("Register Error:", error.message);
      return res.status(error.statusCode || 500).json({ message: error.message || "Error while registering the user" });
   }
};

export const forgetPassword = async (req: Request, res: Response) => {
   try {
      const { uniqueId, voterId } = req.body;
      if (!uniqueId || !voterId) throw new ApiError(400, "Incomplete credentials");

      const uniqueIdNumeric = Number(String(uniqueId).replace(/\D/g, ''));
      if (!Number.isFinite(uniqueIdNumeric)) throw new ApiError(400, "Invalid uniqueId format");

      const userData = await User.findOne({ uniqueId: uniqueIdNumeric });
      if (!userData) throw new ApiError(400, `User with this ID doesn't exist`);

      if (voterId !== userData.voterId) {
         throw new ApiError(400, 'Voter Id is incorrect');
      }

      return ApiResponse(res, 200, "User verified successfully", userData);

   } catch (error: any) {
      console.error("Forget Password Error:", error.message);
      return res.status(error.statusCode || 400).json({ message: error.message || 'Error while updating the password' });
   }
};

export const newPassword = async (req: Request, res: Response) => {
   try {
      const { id } = req.params;
      const { password } = req.body;

      const hashPassword = await bcrypt.hash(password, 10);
      const updateData = await User.findByIdAndUpdate(id, { password: hashPassword }, { new: true });

      if (!updateData) throw new ApiError(404, "User not found");

      return ApiResponse(res, 200, "Password updated successfully", updateData);

   } catch (error: any) {
      console.error("New Password Error:", error.message);
      return res.status(error.statusCode || 400).json({ message: error.message || 'Error while setting up the new password' });
   }
};
