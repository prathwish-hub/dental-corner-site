'use server';
/**
 * @fileOverview A flow for sending appointment confirmation notifications.
 *
 * - sendConfirmation - A function that handles sending email and WhatsApp notifications.
 * - SendConfirmationInput - The input type for the sendConfirmation function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const SendConfirmationInputSchema = z.object({
  name: z.string().describe("The name of the patient."),
  email: z.string().email().describe("The email of the patient."),
  phone: z.string().describe("The phone number of the patient."),
  date: z.string().describe("The date of the appointment."),
  time: z.string().describe("The time of the appointment."),
  service: z.string().describe("The service for the appointment."),
});
export type SendConfirmationInput = z.infer<typeof SendConfirmationInputSchema>;

async function sendEmail(input: SendConfirmationInput) {
  // TODO: Replace this with your actual email sending logic (e.g., using Nodemailer, SendGrid).
  // This is a placeholder implementation.
  console.log(`Sending confirmation email to ${input.email}`);
  const emailBody = `
    Dear ${input.name},

    This is a confirmation that your appointment at Dental Corner is scheduled.

    Service: ${input.service}
    Date: ${input.date}
    Time: ${input.time}

    We look forward to seeing you!

    Best,
    The Dental Corner Team
  `;
  console.log('Email Body:', emailBody);
  // In a real implementation, you would return a promise that resolves on success/rejects on failure.
  return Promise.resolve({ success: true });
}

const sendConfirmationFlow = ai.defineFlow(
  {
    name: 'sendConfirmationFlow',
    inputSchema: SendConfirmationInputSchema,
    outputSchema: z.object({ success: z.boolean(), message: z.string() }),
  },
  async (input) => {
    try {
        const emailResult = await sendEmail(input);
        
        if (emailResult.success) {
             return { success: true, message: 'Confirmation email sent successfully.' };
        } else {
             return { success: false, message: 'Failed to send notification email.' };
        }

    } catch (error: any) {
      console.error('Failed to send notification:', error);
      throw new Error(error.message || 'An unexpected error occurred during notification sending.');
    }
  }
);

export async function sendConfirmation(input: SendConfirmationInput): Promise<{ success: boolean; message: string }> {
  return sendConfirmationFlow(input);
}
