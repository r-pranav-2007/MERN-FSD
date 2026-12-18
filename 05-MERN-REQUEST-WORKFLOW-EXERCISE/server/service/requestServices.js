const mongoose = require("mongoose");
const Request = require("../model/requestSchema");
const { AppError } = require("../middleware/errorMiddleware");

const EDITABLE_FIELDS = ["loanType", "amount", "tenureMonths", "purpose"];
const OWNER_ONLY = "Access denied: only the owner can edit, submit, cancel or discard this request";

// every query goes through here, so a discarded request can never slip out
const notDeleted = (filter = {}) => ({ ...filter, isDeleted: { $ne: true } });

const withPeople = (query) =>
  query.populate("user", "name email role").populate("reviewedBy", "name email");

const isOwner = (request, user) => request.user.equals(user._id);

// checks 3, 4 and 5 from the PDF: valid id, exists, visible to this user
const findVisible = async (id, user) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError(400, "Invalid request id");

  const request = await Request.findOne(notDeleted({ _id: id }));
  if (!request) throw new AppError(404, "Request not found");

  // a draft is private, so for an admin it simply does not exist
  if (user.role === "ADMIN" && request.status === "DRAFT") {
    throw new AppError(404, "Request not found");
  }

  return request;
};

// for edit, submit, discard and cancel: owner first (403), then status (409)
const findOwnRequest = async (id, user, neededStatus, conflictMessage) => {
  const request = await findVisible(id, user);
  if (!isOwner(request, user)) throw new AppError(403, OWNER_ONLY);
  if (request.status !== neededStatus) throw new AppError(409, conflictMessage);
  return request;
};

const reload = (id) => withPeople(Request.findById(id));

const createDraft = async (body, user) => {
  // only the four client fields are picked, anything else in the body is ignored
  const details = {};
  EDITABLE_FIELDS.forEach((field) => {
    if (body[field] !== undefined) details[field] = body[field];
  });

  const request = new Request({ ...details, user: user._id, status: "DRAFT" });
  await request.save();
  return reload(request._id);
};

const getMyRequests = (user) =>
  withPeople(Request.find(notDeleted({ user: user._id })).sort({ createdAt: -1 }));

const getAllRequests = () =>
  withPeople(Request.find(notDeleted({ status: { $ne: "DRAFT" } })).sort({ createdAt: -1 }));

const getRequestById = async (id, user) => {
  const request = await findVisible(id, user);

  if (user.role === "USER" && !isOwner(request, user)) {
    throw new AppError(403, "Access denied: you can only access your own requests");
  }

  return reload(request._id);
};

const editDraft = async (id, body, user) => {
  const request = await findOwnRequest(id, user, "DRAFT", "Only DRAFT requests can be edited");

  const keys = Object.keys(body);
  if (keys.length === 0) throw new AppError(400, "No fields provided to update");
  if (keys.some((key) => !EDITABLE_FIELDS.includes(key))) {
    throw new AppError(400, "Only loanType, amount, tenureMonths and purpose can be edited");
  }

  keys.forEach((key) => request.set(key, body[key]));
  await request.save();
  return reload(request._id);
};

const submitDraft = async (id, user) => {
  const request = await findOwnRequest(id, user, "DRAFT", "Only DRAFT requests can be submitted");

  request.status = "PENDING";
  request.submittedAt = new Date();
  await request.save();
  return reload(request._id);
};

const discardDraft = async (id, user) => {
  const request = await findOwnRequest(id, user, "DRAFT", "Only DRAFT requests can be discarded");

  // soft delete: hide it, keep the document
  request.isDeleted = true;
  request.deletedAt = new Date();
  await request.save();
};

const cancelRequest = async (id, user) => {
  const request = await findOwnRequest(id, user, "PENDING", "Only PENDING requests can be cancelled");

  request.status = "CANCELLED";
  await request.save();
  return reload(request._id);
};

const decideRequest = async (id, body, admin) => {
  const request = await findVisible(id, admin);
  if (request.status !== "PENDING") {
    throw new AppError(409, "Only PENDING requests can be approved or rejected");
  }

  const { status } = body;
  if (status !== "APPROVED" && status !== "REJECTED") {
    throw new AppError(400, "Status must be APPROVED or REJECTED");
  }

  const remarks = typeof body.remarks === "string" ? body.remarks.trim() : "";
  if (status === "REJECTED" && !remarks) {
    throw new AppError(400, "Remarks are required when rejecting a request");
  }

  request.status = status;
  request.reviewedBy = admin._id;
  request.reviewedAt = new Date();
  if (remarks) request.remarks = remarks;

  await request.save();
  return reload(request._id);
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
