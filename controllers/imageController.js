
// controllers/imageController.js

import User from "../models/user.js";
import FormData from "form-data";
import axios from "axios";
import jwt from "jsonwebtoken";

export const generateImage = async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ success: false, message: "Prompt is required" });
    }

    // Validate Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    // Decode JWT token
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find user by ID
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: "User not found" });
    }

    // Check user credit balance
    if (user.creditBalance <= 0) {
      return res.status(400).json({
        success: false,
        message: "No credit balance",
        creditBalance: user.creditBalance,
      });
    }

    // Prepare form data for ClipDrop API
    const formData = new FormData();
    formData.append("prompt", prompt);

    // Send request to ClipDrop API
    const response = await axios.post(
      "https://clipdrop-api.co/text-to-image/v1",
      formData,
      {
        headers: {
          "x-api-key": process.env.CLIPDROP_API,
          ...formData.getHeaders(), // Important for multipart form
        },
        responseType: "arraybuffer", // Receive image as binary buffer
      }
    );

    // Convert image to base64
    const base64Image = Buffer.from(response.data, "binary").toString("base64");
    const resultImage = `data:image/png;base64,${base64Image}`;

    // Deduct credit and save user
    user.creditBalance -= 1;
    await user.save();

    // Send response
    return res.status(200).json({
      success: true,
      message: "Image Generated",
      creditBalance: user.creditBalance,
      resultImage,
    });
  } catch (error) {
    console.error("Error generating image:", error.message || error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};
