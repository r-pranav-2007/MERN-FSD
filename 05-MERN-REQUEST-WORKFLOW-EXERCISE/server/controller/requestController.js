const requestService = require("../service/requestServices");

const send = (res, statusCode, message, data) => {
  const body = { success: true, message };
  if (data !== undefined) body.data = data;
  res.status(statusCode).json(body);
};

const sendList = (res, list) => {
  res.status(200).json({
    success: true,
    message: "Requests fetched successfully",
    count: list.length,
    data: list,
  });
};

const createRequest = async (req, res) => {
  const request = await requestService.createDraft(req.body || {}, req.user);
  send(res, 201, "Draft created successfully", request);
};

const getMyRequests = async (req, res) => {
  sendList(res, await requestService.getMyRequests(req.user));
};

const getAllRequests = async (req, res) => {
  sendList(res, await requestService.getAllRequests());
};

const getRequest = async (req, res) => {
  const request = await requestService.getRequestById(req.params.id, req.user);
  send(res, 200, "Request fetched successfully", request);
};

const editRequest = async (req, res) => {
  const request = await requestService.editDraft(req.params.id, req.body || {}, req.user);
  send(res, 200, "Draft updated successfully", request);
};

const submitRequest = async (req, res) => {
  const request = await requestService.submitDraft(req.params.id, req.user);
  send(res, 200, "Request submitted successfully", request);
};

const discardRequest = async (req, res) => {
  await requestService.discardDraft(req.params.id, req.user);
  send(res, 200, "Draft discarded successfully");
};

const cancelRequest = async (req, res) => {
  const request = await requestService.cancelRequest(req.params.id, req.user);
  send(res, 200, "Request cancelled successfully", request);
};

const decideRequest = async (req, res) => {
  const request = await requestService.decideRequest(req.params.id, req.body || {}, req.user);
  const word = request.status === "APPROVED" ? "approved" : "rejected";
  send(res, 200, `Request ${word} successfully`, request);
};

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequest,
  editRequest,
  submitRequest,
  discardRequest,
  cancelRequest,
  decideRequest,
};
