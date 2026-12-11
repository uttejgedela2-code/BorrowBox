// Every successful response has the same shape: { success, message, data }
const sendSuccess = (res, data, message = 'Success', statusCode = 200) =>
  res.status(statusCode).json({ success: true, message, data });

module.exports = { sendSuccess };
