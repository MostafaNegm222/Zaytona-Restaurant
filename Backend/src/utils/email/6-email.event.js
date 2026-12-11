import { EventEmitter } from "events";
import { customAlphabet } from "nanoid";
import { hash } from "../hashing/hash.js";
import { UserModel } from "../../DB/Models/user.model.js";
import { sendEmails, subject } from "./sendEmail.js";
import { template } from "./generateHTML.js";
import * as dbService from "../../DB/dbService.js";
export const emailEmitter = new EventEmitter();

emailEmitter.on("sendEmail", async (email, userName) => {
  const otp = customAlphabet("0123456789", 6)();
  const hashOTP = hash({ plainText: otp });
  await UserModel.updateOne({ email }, { confirmEmailOTP: hashOTP });

  await sendEmails({
    to: email,
    subject: subject.register,
    html: template(otp, userName, subject.register),
  });
});

emailEmitter.on("forgetPassword", async (email, userName) => {
  const otp = customAlphabet("0123456789", 6)();
  const hashOTP = hash({ plainText: otp });
  await UserModel.updateOne({ email }, { forgetPasswordOTP: hashOTP });
  await sendEmails({
    to: email,
    subject: subject.resetPassword,
    html: template(otp, userName, subject.resetPassword),
  });
});

emailEmitter.on("sendStatusUpdateEmail", async (email, userName, status) => {
  await sendEmails({
    to: email,
    subject: subject[status],
    html: template(userName, userName, subject[status]),
  });
});

// Serverless note: on Vercel the function can be frozen as soon as the
// response is sent, so a fire-and-forget emit would drop the email (and the
// OTP write) half the time. Callers await this instead of using emit().
export const emitAndWait = async (event, ...args) => {
  const listeners = emailEmitter.listeners(event);
  const results = [];
  for (const listener of listeners) {
    results.push(await listener(...args));
  }
  return results;
};
