const Request = require("../model/requestSchema");

// only safe fields, never the whole user
const USER_FIELDS = "name email role";
const REVIEWER_FIELDS = "name email";

const createRequest = (userId, { loanType, amount, tenureMonths, purpose }) => {
  // status, reviewedBy etc. from the body are not picked, so they get ignored
  return Request.create({ user: userId, loanType, amount, tenureMonths, purpose });
};

const getRequestsByUser = (userId) => Request.find({ user: userId }).sort({ createdAt: -1 });

const getAllRequests = () =>
  Request.find().populate("user", USER_FIELDS).sort({ createdAt: -1 });

const getRequestById = (id) => Request.findById(id);

const populateRequest = (request) =>
  request.populate([
    { path: "user", select: USER_FIELDS },
    { path: "reviewedBy", select: REVIEWER_FIELDS },
  ]);

// save() runs the schema validation again
const updateRequest = (request, updates) => {
  request.set(updates);
  return request.save();
};

const cancelRequest = (request) => {
  request.status = "CANCELLED";
  return request.save();
};

const decideRequest = (request, adminId, status, remarks) => {
  request.status = status;
  if (remarks) request.remarks = remarks;
  request.reviewedBy = adminId;
  request.reviewedAt = new Date();
  return request.save();
};

module.exports = {
  createRequest,
  getRequestsByUser,
  getAllRequests,
  getRequestById,
  populateRequest,
  updateRequest,
  cancelRequest,
  decideRequest,
};
