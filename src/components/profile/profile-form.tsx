
'use client';

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/components/auth/auth-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { LoaderCircle, KeyRound, Save, Camera } from 'lucide-react';
import { sendPasswordResetEmail, updateProfile } from 'firebase/auth';
import { auth, db, storage } from '@/lib/firebase';
import { Skeleton } from '../ui/skeleton';
import { doc, updateDoc } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email(),
  role: z.string(),
});

export function ProfileForm() {
  const { user, userData, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [passwordResetLoading, setPasswordResetLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    values: {
      name: userData?.name || '',
      email: userData?.email || '',
      role: userData?.role || '',
    },
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        setSelectedImage(file);
        setPreviewImage(URL.createObjectURL(file));
    }
  };

  const getInitials = (name: string) => {
    return name?.split(' ').map((n) => n[0]).join('') || '';
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({ variant: 'destructive', title: 'Not authenticated' });
      return;
    }
    setLoading(true);
    try {
        let photoURL = userData?.photoURL;
        
        if (selectedImage) {
            const storageRef = ref(storage, `profile-images/${user.uid}/${selectedImage.name}`);
            const snapshot = await uploadBytes(storageRef, selectedImage);
            photoURL = await getDownloadURL(snapshot.ref);
        }

        const dataToUpdate: { name: string; photoURL?: string } = {
            name: values.name,
        };

        if (photoURL) {
            dataToUpdate.photoURL = photoURL;
        }

        if (auth.currentUser) {
            await updateProfile(auth.currentUser, { displayName: values.name, photoURL });
        }
      
        const userDocRef = doc(db, 'users', user.uid);
        await updateDoc(userDocRef, dataToUpdate);

        toast({
            title: 'Success',
            description: 'Your profile has been updated.',
        });
        setSelectedImage(null);
        setPreviewImage(null);

    } catch (error) {
       toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to update profile. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  }

  const handlePasswordReset = async () => {
    if (!userData?.email) return;
    setPasswordResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, userData.email);
      toast({
        title: 'Check your email',
        description: 'A password reset link has been sent to your email address.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to send reset email. Please try again later.',
      });
    } finally {
      setPasswordResetLoading(false);
    }
  }

  if (authLoading || !userData) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-full" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
        <CardFooter className="flex justify-between">
           <Skeleton className="h-10 w-40" />
           <Skeleton className="h-10 w-24" />
        </CardFooter>
      </Card>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle>Your Details</CardTitle>
            <CardDescription>This is your profile information.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-center mb-6">
                <div className="relative">
                    <Avatar className="h-24 w-24 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                        <AvatarImage src={previewImage || userData.photoURL} alt={userData.name} />
                        <AvatarFallback className="text-3xl">{getInitials(userData.name)}</AvatarFallback>
                    </Avatar>
                    <div className="absolute bottom-0 right-0 flex items-center justify-center h-8 w-8 rounded-full bg-primary text-primary-foreground cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                        <Camera className="h-4 w-4" />
                    </div>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageChange}
                        className="hidden"
                        accept="image/png, image/jpeg"
                    />
                </div>
            </div>

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input {...field} disabled />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role</FormLabel>
                  <FormControl>
                    <Input {...field} disabled className="capitalize"/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex flex-col sm:flex-row items-center justify-between border-t px-6 py-4 gap-4">
             <Button
                type="button"
                variant="outline"
                onClick={handlePasswordReset}
                disabled={passwordResetLoading}
                className="w-full sm:w-auto"
              >
                {passwordResetLoading ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <KeyRound className="mr-2 h-4 w-4" />}
                Change Password
              </Button>
            <Button type="submit" disabled={loading} className="w-full sm:w-auto">
              {loading ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save Changes
            </Button>
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}
