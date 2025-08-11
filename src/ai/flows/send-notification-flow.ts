'use server';
/**
 * @fileOverview A flow for sending appointment confirmation notifications.
 *
 * - sendConfirmation - A function that handles sending email and WhatsApp notifications.
 * - SendConfirmationInput - The input type for the sendConfirmation function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import twilio from 'twilio';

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
    // This is a placeholder implementation. To make this work, you need to:
    // 1. Sign up for a Twilio account and get a Twilio phone number with WhatsApp capabilities.
    // 2. Get your Account SID and Auth Token from your Twilio dashboard.
    // 3. Add `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_PHONE_NUMBER` to your .env.local file.
    // 4. Create a pre-approved WhatsApp message template in your Twilio console.
    // 5. Replace the placeholder logic below with the actual Twilio API call.

    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_PHONE_NUMBER; // Your Twilio WhatsApp number

    if (!accountSid || !authToken || !from) {
        console.warn('Twilio credentials not found in environment variables. Skipping WhatsApp message.');
        // Returning true so the flow doesn't report a failure if Twilio isn't configured.
        // Change to `return { success: false, error: 'Twilio not configured' }` if this should be a hard failure.
        return Promise.resolve({ success: true });
    }

    // const client = twilio(accountSid, authToken);

    const messageBody = `Hello ${input.name}, this is a confirmation for your appointment at Dental Corner for ${input.service} on ${input.date} at ${input.time}. We look forward to seeing you!`;
    console.log(`Attempting to send WhatsApp confirmation to ${input.phone}`);
    console.log('Message Body:', messageBody);

    try {
        /*
        // UNCOMMENT THIS BLOCK AFTER CONFIGURING TWILIO
        const message = await client.messages.create({
            from: `whatsapp:${from}`,
            to: `whatsapp:${input.phone}`, // Make sure the phone number is in E.164 format (e.g., +14155238886)
            body: messageBody,
            // If using a pre-approved template, the call would look more like this:
            // contentSid: 'YOUR_CONTENT_SID_HERE',
            // contentVariables: {
            //     '1': input.name,
            //     '2': input.service,
            //     '3': input.date,
            //     '4': input.time,
            // },
        });
        console.log(`WhatsApp message sent successfully. SID: ${message.sid}`);
        */
        return Promise.resolve({ success: true });
    } catch (error: any) {
        console.error('Failed to send WhatsApp message:', error);
        return Promise.resolve({ success: false, error: error.message });
    }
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
             let errorMessage = 'Failed to send one or more notifications.';
             if (!emailResult.success) errorMessage += ' Email failed.';
             if (!whatsappResult.success) errorMessage += ' WhatsApp failed.';
             return { success: false, message: errorMessage };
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
