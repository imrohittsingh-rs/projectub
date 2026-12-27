import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";
import { contactMessageMailgenContent, sendEmail } from "../utils/mail.js";

const stripLineBreaks = (value) => value.replace(/[\r\n]+/g, " ").trim();

const submitContactForm = asyncHandler(async (req, res) => {
  const recipientEmail = (process.env.CONTACT_EMAIL || "").trim();
  if (!recipientEmail) {
    throw new ApiError(
      500,
      "Contact email is not configured on the server. Please set CONTACT_EMAIL.",
    );
  }

  const name = stripLineBreaks(req.body.name);
  const email = stripLineBreaks(req.body.email);
  const subject = stripLineBreaks(req.body.subject);
  const message = req.body.message.trim();

  await sendEmail({
    email: recipientEmail,
    replyTo: email,
    subject: `[Projectub Contact] ${subject} - ${name}`,
    mailgenContent: contactMessageMailgenContent({
      name,
      email,
      subject,
      message,
    }),
  });

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Message sent successfully"));
});

export { submitContactForm };
