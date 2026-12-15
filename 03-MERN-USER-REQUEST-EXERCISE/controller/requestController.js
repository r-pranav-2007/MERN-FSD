const mongoose = require("mongoose");
const requestService = require("../service/requestServices");
const { AppError } = require("../middleware/errorMiddleware");

const EDITABLE_FIELDS = ["loanType", "amount", "tenureMonths", "purpose"];

// checks the id (400) and loads the request (404)
const findRequest = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, "Invalid request id");
  }

  const request = await requestService.getRequestById(id);
  if (!request) throw new AppError(404, "Request not found");

  return request;
};

const checkOwner = (request, user) => {
  if (!request.user.equals(user._id)) {
    throw new AppError(403, "Access denied: only the owner can edit or cancel this request");
  }
};

const checkPending = (request) => {
  if (request.status !== "PENDING") {
    throw new AppError(409, `Request is already ${request.status} and cannot be changed`);
  }
};

const createRequest = async (req, res, next) => {
  try {
    // the owner comes from the cookie, not from the body
    const request = await requestService.createRequest(req.user._id, req.body || {});

    res.status(201).json({
      success: true,
      message: "Request created successfully",
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

const getMyRequests = async (req, res, next) => {
  try {
    const requests = await requestService.getRequestsByUser(req.user._id);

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
    const requests = await requestService.getAllRequests();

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

const getRequest = async (req, res, next) => {
  try {
    const request = await findRequest(req.params.id);

    if (req.user.role !== "ADMIN" && !request.user.equals(req.user._id)) {
      throw new AppError(403, "Access denied: you can only access your own requests");
    }

    res.status(200).json({
      success: true,
      message: "Request fetched successfully",
      data: await requestService.populateRequest(request),
    });
  } catch (error) {
    next(error);
  }
};

const updateRequest = async (req, res, next) => {
  try {
    const request = await findRequest(req.params.id);
    checkOwner(request, req.user);
    checkPending(request);

    const updates = req.body || {};
    const fields = Object.keys(updates);

    if (fields.length === 0) {
      throw new AppError(400, "No fields provided to update");
    }
    if (fields.some((field) => !EDITABLE_FIELDS.includes(field))) {
      throw new AppError(400, "Only loanType, amount, tenureMonths and purpose can be edited");
    }

    const updated = await requestService.updateRequest(request, updates);

    res.status(200).json({
      success: true,
      message: "Request updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

const cancelRequest = async (req, res, next) => {
  try {
    const request = await findRequest(req.params.id);
    checkOwner(request, req.user);
    checkPending(request);

    const cancelled = await requestService.cancelRequest(request);

    res.status(200).json({
      success: true,
      message: "Request cancelled successfully",
      data: cancelled,
    });
  } catch (error) {
    next(error);
  }
};

const decideRequest = async (req, res, next) => {
  try {
    const request = await findRequest(req.params.id);
    checkPending(request);

    const { status, remarks } = req.body || {};

    if (status !== "APPROVED" && status !== "REJECTED") {
      throw new AppError(400, "Status must be APPROVED or REJECTED");
    }
    if (status === "REJECTED" && (!remarks || !String(remarks).trim())) {
      throw new AppError(400, "Remarks are required when rejecting a request");
    }

    const decided = await requestService.decideRequest(request, req.user._id, status, remarks);

    res.status(200).json({
      success: true,
      message: `Request ${status.toLowerCase()} successfully`,
      data: decided,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequest,
  updateRequest,
  cancelRequest,
  decideRequest,
};
