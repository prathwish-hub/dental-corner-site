'use server';
/**
 * @fileOverview A flow for deleting a Firebase user.
 *
 * - deleteUser - A function that handles the user deletion process.
 * - DeleteUserInput - The input type for the deleteUser function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const DeleteUserInputSchema = z.object({
  uid: z.string().describe('The UID of the user to delete.'),
});
export type DeleteUserInput = z.infer<typeof DeleteUserInputSchema>;

// Initialize Firebase Admin SDK if it hasn't been already
if (!getApps().length) {
  initializeApp();
}

const deleteUserFlow = ai.defineFlow(
  {
    name: 'deleteUserFlow',
    inputSchema: DeleteUserInputSchema,
    outputSchema: z.object({ success: z.boolean(), message: z.string() }),
  },
  async (input) => {
    try {
      await getAuth().deleteUser(input.uid);
      return { success: true, message: `User ${input.uid} deleted successfully.` };
    } catch (error: any) {
      console.error('Failed to delete user:', error);
      // It's better to throw the error to be caught by the caller
      // so they can see the actual error message.
      throw new Error(error.message || 'An unexpected error occurred during user deletion.');
    }
  }
);

export async function deleteUser(input: DeleteUserInput): Promise<{ success: boolean, message: string }> {
  return deleteUserFlow(input);
}
