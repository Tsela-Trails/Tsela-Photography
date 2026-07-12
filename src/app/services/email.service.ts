import { inject, Injectable } from '@angular/core';
import { Functions, httpsCallable } from '@angular/fire/functions';

interface EmailResponse {
  success: boolean;
  message: string;
}

interface EmailData {
  recipientEmail: string;
  name: string;
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class EmailService {
  private fns = inject(Functions);

  constructor() {}

  async sendEmail(name: string, email: string, message: string): Promise<EmailResponse> {
    const data: EmailData = {
      name: 'Tsela Trails Enquiry',
      recipientEmail: 'admin@tselatrails.com',
      message: `<p>Name: ${name}</p><p>Email: ${email}</p><p>Message: ${message}</p>`,
    };

    const callSendEmail = httpsCallable<EmailData, EmailResponse>(this.fns, 'sendContactEmail');

    try {
      const result = await callSendEmail(data);
      return result.data;
    } catch (error: any) {
      console.error('Error calling Cloud Function:', error);
      throw new Error(error.message || 'Unknown error occurred while sending email.');
    }
  }
}
