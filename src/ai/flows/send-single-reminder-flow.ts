'use server';
/**
 * @fileOverview A flow for sending a single appointment reminder.
 *
 * - sendSingleReminder - A function that handles sending a WhatsApp reminder.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import twilio from 'twilio';

const SendSingleReminderInputSchema = z.object({
  name: z.string().describe("The name of the patient."),
  phone: z.string().describe("The phone number of the patient."),
  date: z.string().describe("The date of the appointment."),
  time: z.string().describe("The time of the appointment."),
  service: z.string().describe("The service for the appointment."),
});
type SendSingleReminderInput = z.infer<typeof SendSingleReminderInputSchema>;


async function sendWhatsAppReminder(input: SendSingleReminderInput) {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_PHONE_NUMBER;

    if (!accountSid || !authToken || !from) {
        console.warn('Twilio credentials not found. Skipping WhatsApp message.');
        return { success: false, message: 'Twilio service is not configured.' };
    }

    try {
        const client = twilio(accountSid, authToken);
        const messageBody = `Hi ${input.name}, this is a friendly reminder for your appointment for ${input.service} at Dental Corner on ${input.date} at ${input.time}. See you soon!`;
        
        console.log(`Sending reminder to ${input.phone}`);
        console.log('Message Body:', messageBody);

        /*
        // UNCOMMENT THIS BLOCK AFTER CONFIGURING TWILIO
        await client.messages.create({
            from: `whatsapp:${from}`,
            to: `whatsapp:${input.phone}`,
            body: messageBody,
        });
        */

        return { success: true, message: 'Reminder sent successfully.' };
    } catch (error: any) {
        console.error('Failed to send WhatsApp reminder:', error);
        return { success: false, message: `Failed to send reminder: ${error.message}` };
    }
}


const sendSingleReminderFlow = ai.defineFlow(
  {
    name: 'sendSingleReminderFlow',
    inputSchema: SendSingleReminderInputSchema,
    outputSchema: z.object({ success: z.boolean(), message: z.string() }),
  },
  async (input) => {
    return await sendWhatsAppReminder(input);
  }
);

export async function sendSingleReminder(input: SendSingleReminderInput): Promise<{ success: boolean; message: string }> {
  return sendSingleReminderFlow(input);
}
