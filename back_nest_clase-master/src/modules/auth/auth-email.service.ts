import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import nodemailer from 'nodemailer';
import { ConfigService } from '../../config/config.service';

@Injectable()
export class AuthEmailService {
  constructor(private readonly config: ConfigService) {}

  assertConfigured() {
    const host = this.config.getOptional('SMTP_HOST');
    const user = this.config.getOptional('SMTP_USER');
    const configuredPass = this.config.getOptional('SMTP_PASSWORD');
    const pass =
      host?.toLowerCase() === 'smtp.gmail.com'
        ? configuredPass?.replace(/\s/g, '')
        : configuredPass;
    const from = this.config.getOptional('SMTP_FROM');
    if (
      !host ||
      !user ||
      !pass ||
      !from ||
      pass === 'replace_with_your_gmail_app_password' ||
      pass === 'replace_with_your_smtp_password' ||
      pass === 'tu_contraseña_de_aplicación_de_gmail'
    ) {
      throw new ServiceUnavailableException(
        'La recuperación de contraseña no está configurada. Contacta al administrador.',
      );
    }

    const port = Number(this.config.getOptional('SMTP_PORT') ?? 587);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new ServiceUnavailableException('El puerto SMTP configurado no es válido.');
    }

    return {
      host,
      port,
      secure: this.config.getOptional('SMTP_SECURE') === 'true',
      auth: { user, pass },
      from,
    };
  }

  async sendPasswordReset(email: string, resetUrl: string) {
    const options = this.assertConfigured();
    const transporter = nodemailer.createTransport(options);

    try {
      await transporter.sendMail({
        from: options.from,
        to: email,
        subject: 'Restablece tu contraseña',
        text: `Para crear una nueva contraseña, abre este enlace (válido durante 30 minutos): ${resetUrl}`,
        html: `<p>Recibimos una solicitud para restablecer tu contraseña.</p><p><a href="${resetUrl}">Crear una nueva contraseña</a></p><p>El enlace caduca en 30 minutos. Si no solicitaste el cambio, ignora este correo.</p>`,
      });
    } catch {
      throw new ServiceUnavailableException(
        'No se pudo enviar el correo de recuperación. Verifica la configuración SMTP.',
      );
    }
  }
}
