const mongoose = require("mongoose");
const Request = require("../model/requestSchema");

const createHttpError = (statusCode, message, errors) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  if (errors) err.errors = errors;
  return err;
};

const validateObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createHttpError(400, "Invalid request id");
  }
};

const findActiveRequest = async (id, currentUser) => {
  validateObjectId(id);

  const request = await Request.findOne({
    _id: id,
    isDeleted: { $ne: true },
  })
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");

  if (!request) {
    throw createHttpError(404, "Request not found");
  }

  // Step 5: Visible to this user? An ADMIN cannot see a DRAFT
  if (currentUser.role === "ADMIN" && request.status === "DRAFT") {
    throw createHttpError(404, "Request not found");
  }

  return request;
};

const createDraft = async (body, userId) => {
  const { loanType, amount, tenureMonths, purpose } = body;

  const request = await Request.create({
    user: userId,
    loanType,
    amount,
    tenureMonths,
    purpose,
    status: "DRAFT",
    isDeleted: false,
  });

  return await Request.findById(request._id)
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};

const getMyRequests = async (userId) => {
  return await Request.find({
    user: userId,
    isDeleted: { $ne: true },
  })
    .populate("user", "name email role")
    .populate("reviewedBy", "name email")
    .sort({ createdAt: -1 });
};

const getAllRequests = async () => {
  return await Request.find({
    isDeleted: { $ne: true },
    status: { $ne: "DRAFT" },
  })
    .populate("user", "name email role")
    .populate("reviewedBy", "name email")
    .sort({ createdAt: -1 });
};

const getRequestById = async (id, currentUser) => {
  const request = await findActiveRequest(id, currentUser);

  // Step 6: Owner or ADMIN where allowed
  if (
    currentUser.role !== "ADMIN" &&
    !request.user._id.equals(currentUser._id)
  ) {
    throw createHttpError(
      403,
      "Access denied: you can only access your own requests"
    );
  }

  return request;
};

const editDraft = async (id, body, currentUser) => {
  const request = await findActiveRequest(id, currentUser);

  // Step 6: Owner check
  if (!request.user._id.equals(currentUser._id)) {
    throw createHttpError(
      403,
      "Access denied: only the owner can edit, submit, cancel or discard this request"
    );
  }

  // Step 7: Status guard
  if (request.status !== "DRAFT") {
    throw createHttpError(409, "Only DRAFT requests can be edited");
  }

  // Step 8: Whitelist & body validation
  const keys = Object.keys(body || {});
  if (keys.length === 0) {
    throw createHttpError(400, "No fields provided to update");
  }

  const allowedKeys = ["loanType", "amount", "tenureMonths", "purpose"];
  const hasInvalidKey = keys.some((key) => !allowedKeys.includes(key));
  if (hasInvalidKey) {
    throw createHttpError(
      400,
      "Only loanType, amount, tenureMonths and purpose can be edited"
    );
  }

  keys.forEach((key) => {
    request[key] = body[key];
  });

  await request.save();

  return await Request.findById(request._id)
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};

const submitDraft = async (id, currentUser) => {
  const request = await findActiveRequest(id, currentUser);

  if (!request.user._id.equals(currentUser._id)) {
    throw createHttpError(
      403,
      "Access denied: only the owner can edit, submit, cancel or discard this request"
    );
  }

  if (request.status !== "DRAFT") {
    throw createHttpError(409, "Only DRAFT requests can be submitted");
  }

  request.status = "PENDING";
  request.submittedAt = new Date();
  await request.save();

  return await Request.findById(request._id)
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};

const discardDraft = async (id, currentUser) => {
  const request = await findActiveRequest(id, currentUser);

  if (!request.user._id.equals(currentUser._id)) {
    throw createHttpError(
      403,
      "Access denied: only the owner can edit, submit, cancel or discard this request"
    );
  }

  if (request.status !== "DRAFT") {
    throw createHttpError(409, "Only DRAFT requests can be discarded");
  }

  request.isDeleted = true;
  request.deletedAt = new Date();
  await request.save();

  return null;
};

const cancelRequest = async (id, currentUser) => {
  const request = await findActiveRequest(id, currentUser);

  if (!request.user._id.equals(currentUser._id)) {
    throw createHttpError(
      403,
      "Access denied: only the owner can edit, submit, cancel or discard this request"
    );
  }

  if (request.status !== "PENDING") {
    throw createHttpError(409, "Only PENDING requests can be cancelled");
  }

  request.status = "CANCELLED";
  await request.save();

  return await Request.findById(request._id)
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};

const decideRequest = async (id, body, currentUser) => {
  const request = await findActiveRequest(id, currentUser);

  // Step 7: Status guard
  if (request.status !== "PENDING") {
    throw createHttpError(
      409,
      "Only PENDING requests can be approved or rejected"
    );
  }

  // Step 8: Body validation
  const { status, remarks } = body || {};
  if (status !== "APPROVED" && status !== "REJECTED") {
    throw createHttpError(400, "Status must be APPROVED or REJECTED");
  }

  const trimmedRemarks = typeof remarks === "string" ? remarks.trim() : "";

  if (status === "REJECTED" && !trimmedRemarks) {
    throw createHttpError(400, "Remarks are required when rejecting a request");
  }

  request.status = status;
  request.reviewedBy = currentUser._id;
  request.reviewedAt = new Date();
  if (trimmedRemarks) {
    request.remarks = trimmedRemarks;
  }

  await request.save();

  return await Request.findById(request._id)
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};

module.exports = {
  createDraft,
  getMyRequests,
  getAllRequests,
  getRequestById,
  editDraft,
  submitDraft,
  discardDraft,
  cancelRequest,
  decideRequest,
};