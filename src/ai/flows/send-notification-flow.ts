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

async function sendWhatsAppMessage(input: SendConfirmationInput) {
    // TODO: Replace this with your actual WhatsApp sending logic (e.g., using Twilio API).
    // This is a placeholder implementation.
    // Note: WhatsApp requires using pre-approved message templates for business-initiated conversations.
    console.log(`Sending WhatsApp confirmation to ${input.phone}`);
    const messageBody = `Hello ${input.name}, this is a confirmation for your appointment at Dental Corner for ${input.service} on ${input.date} at ${input.time}. We look forward to seeing you!`;
    console.log('WhatsApp Message:', messageBody);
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
        // You can run these in parallel to speed up the process
        const [emailResult, whatsappResult] = await Promise.all([
            sendEmail(input),
            sendWhatsAppMessage(input)
        ]);
        
        if (emailResult.success && whatsappResult.success) {
             return { success: true, message: 'Confirmation email and WhatsApp message sent successfully.' };
        } else {
             // You could add more granular error handling here to see which one failed.
             return { success: false, message: 'Failed to send one or more notifications.' };
        }

    } catch (error: any) {
      console.error('Failed to send notifications:', error);
      throw new Error(error.message || 'An unexpected error occurred during notification sending.');
    }
  }
);

export async function sendConfirmation(input: SendConfirmationInput): Promise<{ success: boolean; message: string }> {
  return sendConfirmationFlow(input);
}
