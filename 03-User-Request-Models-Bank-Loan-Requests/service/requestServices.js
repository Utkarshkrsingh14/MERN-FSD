// service/requestServices.js
const mongoose = require("mongoose");
const Request = require("../model/requestSchema");

const EDITABLE_FIELDS = ["loanType", "amount", "tenureMonths", "purpose"];

const validateRequestId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const err = new Error("Invalid request id");
    err.statusCode = 400;
    throw err;
  }
};

const createRequest = async (userId, body) => {
  const { loanType, amount, tenureMonths, purpose } = body || {};

  const doc = new Request({
    user: userId,
    loanType,
    amount,
    tenureMonths,
    purpose,
    status: "PENDING",
    reviewedBy: null,
    reviewedAt: null,
  });

  return doc.save();
};

const getMyRequests = async (userId) => {
  return Request.find({ user: userId });
};

const getAllRequests = async () => {
  return Request.find().populate("user", "name email role");
};

const getRequestById = async (id, currentUser) => {
  validateRequestId(id);

  const reqDoc = await Request.findById(id)
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");

  if (!reqDoc) {
    const err = new Error("Request not found");
    err.statusCode = 404;
    throw err;
  }

  const ownerId = reqDoc.user?._id ? reqDoc.user._id.toString() : reqDoc.user.toString();
  const isOwner = ownerId === currentUser._id.toString();
  const isAdmin = currentUser.role === "ADMIN";

  if (!isOwner && !isAdmin) {
    const err = new Error("Access denied: you can only access your own requests");
    err.statusCode = 403;
    throw err;
  }

  return reqDoc;
};

const editRequest = async (id, currentUser, body) => {
  validateRequestId(id);

  const reqDoc = await Request.findById(id);
  if (!reqDoc) {
    const err = new Error("Request not found");
    err.statusCode = 404;
    throw err;
  }

  if (!reqDoc.user.equals(currentUser._id)) {
    const err = new Error(
      "Access denied: only the owner can edit or cancel this request"
    );
    err.statusCode = 403;
    throw err;
  }

  if (reqDoc.status !== "PENDING") {
    const err = new Error(
      `Request is already ${reqDoc.status} and cannot be changed`
    );
    err.statusCode = 409;
    throw err;
  }

  const keys = Object.keys(body || {});
  if (keys.length === 0) {
    const err = new Error("No fields provided to update");
    err.statusCode = 400;
    throw err;
  }

  const hasDisallowedKey = keys.some((k) => !EDITABLE_FIELDS.includes(k));
  if (hasDisallowedKey) {
    const err = new Error(
      "Only loanType, amount, tenureMonths and purpose can be edited"
    );
    err.statusCode = 400;
    throw err;
  }

  for (const key of EDITABLE_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, key)) {
      reqDoc[key] = body[key];
    }
  }

  return reqDoc.save();
};

const cancelRequest = async (id, currentUser) => {
  validateRequestId(id);

  const reqDoc = await Request.findById(id);
  if (!reqDoc) {
    const err = new Error("Request not found");
    err.statusCode = 404;
    throw err;
  }

  if (!reqDoc.user.equals(currentUser._id)) {
    const err = new Error(
      "Access denied: only the owner can edit or cancel this request"
    );
    err.statusCode = 403;
    throw err;
  }

  if (reqDoc.status !== "PENDING") {
    const err = new Error(
      `Request is already ${reqDoc.status} and cannot be changed`
    );
    err.statusCode = 409;
    throw err;
  }

  reqDoc.status = "CANCELLED";
  return reqDoc.save();
};

const decideRequest = async (id, adminUser, body) => {
  validateRequestId(id);

  const reqDoc = await Request.findById(id);
  if (!reqDoc) {
    const err = new Error("Request not found");
    err.statusCode = 404;
    throw err;
  }

  if (reqDoc.status !== "PENDING") {
    const err = new Error(
      `Request is already ${reqDoc.status} and cannot be changed`
    );
    err.statusCode = 409;
    throw err;
  }

  const { status, remarks } = body || {};
  if (status !== "APPROVED" && status !== "REJECTED") {
    const err = new Error("Status must be APPROVED or REJECTED");
    err.statusCode = 400;
    throw err;
  }

  const trimmedRemarks = typeof remarks === "string" ? remarks.trim() : "";
  if (status === "REJECTED" && !trimmedRemarks) {
    const err = new Error("Remarks are required when rejecting a request");
    err.statusCode = 400;
    throw err;
  }

  reqDoc.status = status;
  reqDoc.reviewedBy = adminUser._id;
  reqDoc.reviewedAt = new Date();
  if (trimmedRemarks) {
    reqDoc.remarks = trimmedRemarks;
  }

  return reqDoc.save();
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