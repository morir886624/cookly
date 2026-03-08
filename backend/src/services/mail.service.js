import path from 'node:path';
import fs from 'fs';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

// Get the directory of the current file
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Construct path relative to src/services/mail.service.js → src/templates/emails
const TEMPLATES_DIR = path.resolve(__dirname, '..', 'templates', 'emails');

const transporter = nodemailer.createTransport({
  host: env.MAIL_HOST,
  port: env.MAIL_PORT,
  auth: env.MAIL_APP_USER
    ? {
        user: env.MAIL_APP_USER,
        pass: env.MAIL_APP_PASSWORD,
      }
    : undefined,
});

/**
 * Read email template from file and replace placeholders
 */
const renderTemplate = (templateName, variables) => {
  const templatePath = path.join(TEMPLATES_DIR, `${templateName}.html`);

  if (!fs.existsSync(templatePath)) {
    throw new Error(`Email template not found: ${templatePath}`);
  }

  let html = fs.readFileSync(templatePath, 'utf-8');

  Object.entries(variables).forEach(([key, value]) => {
    html = html.replace(new RegExp(`{{${key}}}`, 'g'), value);
  });

  return html;
};

const sendValidationCreateUserEmail = async (to, token) => {
  const verifyLink = `${env.FRONTEND_URL}/verify-email?token=${token}`;

  const html = renderTemplate('verify-email', {
    VERIFY_LINK: verifyLink,
  });

  await transporter.sendMail({
    from: `Cookly <${env.MAIL_FROM}>`,
    to,
    subject: 'Confirmez votre email - Cookly',
    html,
  });
};

const sendResetPasswordEmail = async (to, token) => {
  const resetLink = `${env.FRONTEND_URL}/reset-password?token=${token}`;

  const html = renderTemplate('reset-password', {
    RESET_LINK: resetLink,
  });

  await transporter.sendMail({
    from: `Cookly <${env.MAIL_FROM}>`,
    to,
    subject: 'Réinitialisez votre mot de passe - Cookly',
    html,
  });
};

const sendEmailChangeVerification = async (to, token) => {
  const verifyLink = `${env.FRONTEND_URL}/verify-email?token=${token}`;

  const html = renderTemplate('verify-email-change', {
    VERIFY_LINK: verifyLink,
  });

  await transporter.sendMail({
    from: `Cookly <${env.MAIL_FROM}>`,
    to,
    subject: 'Confirmez votre nouvelle adresse email - Cookly',
    html,
  });
};

const sendRecipeDeletionWarning = async (to, pseudonyme, recipeName, recipeId) => {
  const recipeUrl = `${env.FRONTEND_URL}/recipes/${recipeId}`;
  const html = renderTemplate('recipe-deletion-warning', {
    PSEUDONYME: pseudonyme,
    RECIPE_TITLE: recipeName,
    RECIPE_URL: recipeUrl,
  });
  await transporter.sendMail({
    from: `Cookly <${env.MAIL_FROM}>`,
    to,
    subject: `Votre recette "${recipeName}" sera supprimée dans 7 jours`,
    html,
  });
};

export {
  sendResetPasswordEmail,
  sendValidationCreateUserEmail,
  sendEmailChangeVerification,
  sendRecipeDeletionWarning,
};
