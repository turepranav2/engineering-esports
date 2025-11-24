import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { logger } from '../utils/logger';

interface RegistrationData {
  teamName: string;
  captainName: string;
  captainEmail: string;
  captainPhone: string;
  player1Name: string;
  player1Ingame: string;
  player1UID: string;
  player2Name: string;
  player2Ingame: string;
  player2UID: string;
  player3Name: string;
  player3Ingame: string;
  player3UID: string;
  player4Name: string;
  player4Ingame: string;
  player4UID: string;
  substituteName?: string | null;
  substituteIngame?: string | null;
  substituteUID?: string | null;
}

interface TournamentData {
  name: string;
  date: string;
  time: string;
  location: string;
  prizePool: string;
  rules?: string | null;
  whatsappLink?: string | null;
}

export class EmailService {
  private transporter: nodemailer.Transporter | null = null;

  constructor() {
    // Initialize transporter if SMTP credentials are available
    if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) {
      this.transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465,
        auth: {
          user: env.SMTP_USER,
          pass: env.SMTP_PASS,
        },
      });
    }
  }

  /**
   * Send registration confirmation email with all details
   */
  async sendRegistrationConfirmation(
    registrationData: RegistrationData,
    tournamentData: TournamentData
  ): Promise<void> {
    if (!this.transporter) {
      logger.warn('[Email Service] SMTP not configured, skipping email');
      return;
    }

    try {
      const whatsappSection = tournamentData.whatsappLink
        ? `
        <div style="margin: 20px 0; padding: 15px; background-color: #25D366; border-radius: 8px; text-align: center;">
          <h3 style="color: white; margin: 0 0 10px 0;">Join Our WhatsApp Group</h3>
          <a href="${tournamentData.whatsappLink}" 
             style="display: inline-block; padding: 10px 20px; background-color: white; color: #25D366; text-decoration: none; border-radius: 5px; font-weight: bold;">
            Join Group
          </a>
        </div>
      `
        : '';

      const substituteSection = registrationData.substituteName
        ? `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Substitute</strong></td>
          <td style="padding: 8px; border-bottom: 1px solid #eee;">
            Name: ${registrationData.substituteName}<br>
            IGN: ${registrationData.substituteIngame || 'N/A'}<br>
            UID: ${registrationData.substituteUID || 'N/A'}
          </td>
        </tr>
      `
        : '';

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .section { margin: 20px 0; }
            table { width: 100%; border-collapse: collapse; margin: 15px 0; }
            th { background-color: #667eea; color: white; padding: 12px; text-align: left; }
            td { padding: 8px; border-bottom: 1px solid #eee; }
            .highlight { background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 15px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎮 Registration Confirmed!</h1>
              <p>Thank you for registering for ${tournamentData.name}</p>
            </div>
            <div class="content">
              <div class="section">
                <h2>Team Details</h2>
                <table>
                  <tr>
                    <td><strong>Team Name</strong></td>
                    <td>${registrationData.teamName}</td>
                  </tr>
                  <tr>
                    <td><strong>Team Leader</strong></td>
                    <td>${registrationData.captainName}</td>
                  </tr>
                  <tr>
                    <td><strong>Email</strong></td>
                    <td>${registrationData.captainEmail}</td>
                  </tr>
                  <tr>
                    <td><strong>Phone</strong></td>
                    <td>${registrationData.captainPhone}</td>
                  </tr>
                </table>
              </div>

              <div class="section">
                <h2>Player Details</h2>
                <table>
                  <tr>
                    <th>Player</th>
                    <th>Details</th>
                  </tr>
                  <tr>
                    <td><strong>Player 1</strong></td>
                    <td>
                      Name: ${registrationData.player1Name}<br>
                      IGN: ${registrationData.player1Ingame}<br>
                      UID: ${registrationData.player1UID}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>Player 2</strong></td>
                    <td>
                      Name: ${registrationData.player2Name}<br>
                      IGN: ${registrationData.player2Ingame}<br>
                      UID: ${registrationData.player2UID}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>Player 3</strong></td>
                    <td>
                      Name: ${registrationData.player3Name}<br>
                      IGN: ${registrationData.player3Ingame}<br>
                      UID: ${registrationData.player3UID}
                    </td>
                  </tr>
                  <tr>
                    <td><strong>Player 4</strong></td>
                    <td>
                      Name: ${registrationData.player4Name}<br>
                      IGN: ${registrationData.player4Ingame}<br>
                      UID: ${registrationData.player4UID}
                    </td>
                  </tr>
                  ${substituteSection}
                </table>
              </div>

              <div class="section">
                <h2>Tournament Details</h2>
                <table>
                  <tr>
                    <td><strong>Event Name</strong></td>
                    <td>${tournamentData.name}</td>
                  </tr>
                  <tr>
                    <td><strong>Date</strong></td>
                    <td>${new Date(tournamentData.date).toLocaleDateString()}</td>
                  </tr>
                  <tr>
                    <td><strong>Time</strong></td>
                    <td>${tournamentData.time}</td>
                  </tr>
                  <tr>
                    <td><strong>Location</strong></td>
                    <td>${tournamentData.location}</td>
                  </tr>
                  <tr>
                    <td><strong>Prize Pool</strong></td>
                    <td>${tournamentData.prizePool}</td>
                  </tr>
                </table>
              </div>

              ${tournamentData.rules ? `
              <div class="section">
                <h2>Tournament Rules</h2>
                <div class="highlight">
                  ${tournamentData.rules.split('\n').map(rule => `<p style="margin: 5px 0;">• ${rule}</p>`).join('')}
                </div>
              </div>
              ` : ''}

              ${whatsappSection}

              <div class="section" style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 2px solid #eee;">
                <p style="color: #666;">Good luck! See you at the battlefield! 🎯</p>
                <p style="color: #999; font-size: 12px;">Engineers Esports Team</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `;

      await this.transporter.sendMail({
        from: `"Engineers Esports" <${env.SMTP_USER}>`,
        to: registrationData.captainEmail,
        subject: `Registration Confirmed: ${tournamentData.name}`,
        html: htmlContent,
      });

      logger.info(`[Email Service] Registration confirmation sent to ${registrationData.captainEmail}`);
    } catch (error) {
      logger.error(`[Email Service] Failed to send registration confirmation:`, error);
      // Don't throw error - email failure shouldn't break registration
    }
  }

  /**
   * Send payment confirmation email
   */
  async sendPaymentConfirmation(
    email: string,
    teamName: string,
    amount: number,
    orderId: string
  ): Promise<void> {
    if (!this.transporter) {
      logger.warn('[Email Service] SMTP not configured, skipping email');
      return;
    }

    try {
      await this.transporter.sendMail({
        from: `"Engineers Esports" <${env.SMTP_USER}>`,
        to: email,
        subject: `Payment Confirmed - ${teamName}`,
        html: `
          <h2>Payment Confirmed!</h2>
          <p>Your payment of ₹${amount} has been confirmed.</p>
          <p><strong>Order ID:</strong> ${orderId}</p>
          <p>Thank you for your registration!</p>
        `,
      });

      logger.info(`[Email Service] Payment confirmation sent to ${email}`);
    } catch (error) {
      logger.error(`[Email Service] Failed to send payment confirmation:`, error);
    }
  }

  /**
   * Send contact form notification
   */
  async sendContactNotification(
    name: string,
    email: string,
    message: string
  ): Promise<void> {
    if (!this.transporter) {
      logger.warn('[Email Service] SMTP not configured, skipping email');
      return;
    }

    try {
      await this.transporter.sendMail({
        from: `"Engineers Esports" <${env.SMTP_USER}>`,
        to: env.SMTP_USER,
        subject: `New Contact Form Submission from ${name}`,
        html: `
          <h2>New Contact Form Submission</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Message:</strong></p>
          <p>${message}</p>
        `,
      });

      logger.info(`[Email Service] Contact notification sent`);
    } catch (error) {
      logger.error(`[Email Service] Failed to send contact notification:`, error);
    }
  }
}

