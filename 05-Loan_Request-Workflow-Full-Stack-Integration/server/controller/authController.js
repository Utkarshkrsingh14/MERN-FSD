const authServices = require("../service/authServices");
const generateToken = require("../utils/generateToken");

const register = async (req, res, next) => {
  try {
    const user = await authServices.registerUser(req.body);
    generateToken(res, user._id);
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const user = await authServices.loginUser(req.body);
    generateToken(res, user._id);
    res.status(200).json({
      success: true,
      message: "Login successful (cookie set)",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const logout = (req, res) => {
  res.cookie("token", "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    expires: new Date(0),
  });
  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

const getMe = (req, res) => {
  res.status(200).json({
    success: true,
    message: "Profile fetched successfully",
    data: req.user,
  });
};

module.exports = { register, login, logout, getMe };