const mongoose = require("mongoose");
const userService = require("../service/userServices");
const requestService = require("../service/requestServices");
const { AppError } = require("../middleware/errorMiddleware");

// checks the id (400) and loads the user (404)
const findUser = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, "Invalid user id");
  }

  const user = await userService.getUserById(id);
  if (!user) throw new AppError(404, "User not found");

  return user;
};

const getAllUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers();

    res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

const getUser = async (req, res, next) => {
  try {
    const user = await findUser(req.params.id);

    res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const getUserRequests = async (req, res, next) => {
  try {
    const user = await findUser(req.params.id);
    const requests = await requestService.getRequestsByUser(user._id);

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

const deleteUser = async (req, res, next) => {
  try {
    const user = await findUser(req.params.id);

    // reviewedBy points to an ADMIN, so admins must stay
    if (user.role === "ADMIN") {
      throw new AppError(403, "ADMIN account cannot be deleted");
    }

    const deletedRequests = await userService.deleteUserAndRequests(user._id);

    res.status(200).json({
      success: true,
      message: "User and their requests deleted successfully",
      deletedRequests,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, getUser, getUserRequests, deleteUser };
