const requestServices = require("../service/requestServices");

const createRequest = async (req, res, next) => {
  try {
    const request = await requestServices.createDraft(req.body, req.user._id);
    res.status(201).json({
      success: true,
      message: "Draft created successfully",
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

const getMyRequests = async (req, res, next) => {
  try {
    const requests = await requestServices.getMyRequests(req.user._id);
    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};

const getAllRequests = async (req, res, next) => {
  try {
    const requests = await requestServices.getAllRequests();
    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};

const getRequestById = async (req, res, next) => {
  try {
    const request = await requestServices.getRequestById(
      req.params.id,
      req.user
    );
    res.status(200).json({
      success: true,
      message: "Request fetched successfully",
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

const editRequest = async (req, res, next) => {
  try {
    const request = await requestServices.editDraft(
      req.params.id,
      req.body,
      req.user
    );
    res.status(200).json({
      success: true,
      message: "Draft updated successfully",
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

const submitRequest = async (req, res, next) => {
  try {
    const request = await requestServices.submitDraft(
      req.params.id,
      req.user
    );
    res.status(200).json({
      success: true,
      message: "Request submitted successfully",
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

const discardRequest = async (req, res, next) => {
  try {
    await requestServices.discardDraft(req.params.id, req.user);
    res.status(200).json({
      success: true,
      message: "Draft discarded successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

const cancelRequest = async (req, res, next) => {
  try {
    const request = await requestServices.cancelRequest(
      req.params.id,
      req.user
    );
    res.status(200).json({
      success: true,
      message: "Request cancelled successfully",
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

const decideRequest = async (req, res, next) => {
  try {
    const request = await requestServices.decideRequest(
      req.params.id,
      req.body,
      req.user
    );
    const msg =
      request.status === "APPROVED"
        ? "Request approved successfully"
        : "Request rejected successfully";

    res.status(200).json({
      success: true,
      message: msg,
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  editRequest,
  submitRequest,
  discardRequest,
  cancelRequest,
  decideRequest,
};