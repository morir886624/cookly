import nodemailer from 'nodemailer';

// Création du mail transporter
const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: process.env.MAIL_PORT,
  auth: process.env.MAIL_USER
    ? {
        user: process.env.MAIL_APP_USER,
        pass: process.env.MAIL_APP_PASSWORD,
      }
    : undefined,
});

// Template de mail pour un envoie d'un lien pour réinitialiser le mot de passe.
async function sendResetPasswordEmail(to, token) {
  const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

  await transporter.sendMail({
    from: process.env.MAIL_APP_USER,
    to,
    subject: 'Réinitialisation de votre mot de passe',
    html: `
    <p>Bonjour,</p>
    <p>Vous avez demandé à réinitialiser votre mot de passe.</p>
    </br>
    <p>Afin de poursuivre la procédure, cliquez sur le lien ci-dessous pour continuer :</p>
    <a href="${resetLink}">${resetLink}</a>
    <p><i>(Ce lien est valable pendant 15 minutes.)</i></p>
    </br>
    </br>
    <p>Cordialement,</p>
    <p>L'équipe Cookly</p>
    `,
  });
}

// Template de mail pour un envoie d'un lien pour confirmer la création d'un nouveau compte.
async function sendValidationCreateUserEmail(to, token) {
  const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

  await transporter.sendMail({
    from: `Cookly <${process.env.MAIL_APP_USER}>`,
    to,
    subject: 'Confirmation - Création de compte',
    html: `
    <p>Bonjour,</p>
    <p>Vous avez demandé à créer un nouveau compte sur Cookly.</p>
    </br>
    <p>Afin de confirmer la création du compte, cliquez sur le lien ci-dessous pour continuer :</p>
    <a href="${resetLink}">${resetLink}</a>
    <p><i>(Ce lien est valable pendant 15 minutes.)</i></p>
    </br>
    </br>
    <p>Cordialement,</p>
    <p>L'équipe Cookly</p>
    `,
  });
}

// Export des fonctions
export { sendResetPasswordEmail, sendValidationCreateUserEmail };
