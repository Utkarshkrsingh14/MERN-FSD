// controller/requestController.js
const requestService = require("../service/requestServices");

const createRequest = async (req, res, next) => {
  try {
    const created = await requestService.createRequest(req.user._id, req.body);
    return res.status(201).json({
      success: true,
      message: "Request created successfully",
      data: created,
    });
  } catch (err) {
    next(err);
  }
};

const getMyRequests = async (req, res, next) => {
  try {
    const requests = await requestService.getMyRequests(req.user._id);
    return res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests,
    });
  } catch (err) {
    next(err);
  }
};

const getAllRequests = async (req, res, next) => {
  try {
    const requests = await requestService.getAllRequests();
    return res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests,
    });
  } catch (err) {
    next(err);
  }
};

const getRequestById = async (req, res, next) => {
  try {
    const requestDoc = await requestService.getRequestById(
      req.params.id,
      req.user
    );
    return res.status(200).json({
      success: true,
      message: "Request fetched successfully",
      data: requestDoc,
    });
  } catch (err) {
    next(err);
  }
};

const editRequest = async (req, res, next) => {
  try {
    const updated = await requestService.editRequest(
      req.params.id,
      req.user,
      req.body
    );
    return res.status(200).json({
      success: true,
      message: "Request updated successfully",
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

const cancelRequest = async (req, res, next) => {
  try {
    const cancelled = await requestService.cancelRequest(
      req.params.id,
      req.user
    );
    return res.status(200).json({
      success: true,
      message: "Request cancelled successfully",
      data: cancelled,
    });
  } catch (err) {
    next(err);
  }
};

const decideRequest = async (req, res, next) => {
  try {
    const decided = await requestService.decideRequest(
      req.params.id,
      req.user,
      req.body
    );
    const message =
      decided.status === "APPROVED"
        ? "Request approved successfully"
        : "Request rejected successfully";

    return res.status(200).json({
      success: true,
      message,
      data: decided,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  editRequest,
  cancelRequest,
  decideRequest,
};