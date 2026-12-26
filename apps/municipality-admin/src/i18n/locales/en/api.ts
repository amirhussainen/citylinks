const data = {
  loginFailed: "Login failed",
  invalidSuperPassword: "Invalid superuser password",
  fetchLocationsFailed: "Failed to fetch locations",
  fetchBinsFailed: "Failed to fetch trash bins",
  fetchFireAlertsFailed: "Failed to fetch fire alerts",
  createBinFailed: "Failed to create trash bin",
  deleteBinFailed: "Failed to delete trash bin",
  authRequired: "Authentication required",
  createUserFailed: "Failed to create user",
  fetchUsersFailed: "Failed to fetch users",
  serverError: "Server communication error",
  updateUserFailed: "Failed to update user",
  unauthorized: "Unauthorized. Please sign in again.",
  forbidden: "You do not have permission for this action.",
  userNotFound: "User not found.",
  usernameTaken: "This username is already taken.",
  invalidData: "Invalid request data.",
  deleteUserFailed: "Failed to delete user"
} as const;

export default data;
