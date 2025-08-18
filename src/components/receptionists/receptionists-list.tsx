'use client';

import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/components/auth/auth-provider';
import type { UserData } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { AddReceptionistDialog } from '@/components/receptionists/add-receptionist-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle, Trash2, Users, UserPlus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Skeleton } from '../ui/skeleton';
import { deleteUser } from '@/ai/flows/delete-user-flow';

const ReceptionistRow = ({ receptionist }: { receptionist: UserData }) => {
    const { toast } = useToast();

    const handlePromote = async () => {
        try {
            const userRef = doc(db, 'users', receptionist.uid);
            await updateDoc(userRef, { role: 'admin' });
            toast({
                title: 'Promotion Successful',
                description: `${receptionist.name} has been promoted to Admin.`,
            });
        } catch (error) {
            console.error('Promotion error:', error);
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Could not promote receptionist.',
            });
        }
    };
    
    const handleDelete = async () => {
        try {
            // First, delete the user from Firebase Auth via the Genkit flow
            await deleteUser({ uid: receptionist.uid });
            
            // Then, delete the user record from Firestore
            await deleteDoc(doc(db, "users", receptionist.uid));
            
            toast({ title: "Receptionist Deleted", description: `${receptionist.name} has been successfully deleted.` });
        } catch (error) {
            console.error("Deletion error:", error);
            toast({ variant: "destructive", title: "Error", description: "Could not delete receptionist. They may have been partially removed. Please check the console." });
        }
    };
    
    const getInitials = (name: string) => name.split(' ').map((n) => n[0]).join('');

    return (
        <TableRow>
            <TableCell>
                <div className="flex items-center gap-3">
                    <Avatar>
                        <AvatarImage src={`https://placehold.co/40x40/64748b/FFFFFF.png`} data-ai-hint="person avatar" />
                        <AvatarFallback>{getInitials(receptionist.name)}</AvatarFallback>
                    </Avatar>
                    <div>
                        <div className="font-medium">{receptionist.name}</div>
                        <div className="text-sm text-muted-foreground">{receptionist.email}</div>
                    </div>
                </div>
            </TableCell>
            <TableCell className="text-right">
                <AlertDialog>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Actions</span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={handlePromote}>
                                <UserPlus className="mr-2 h-4 w-4" />
                                Promote to Admin
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                             <AlertDialogTrigger asChild>
                                <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                </DropdownMenuItem>
                            </AlertDialogTrigger>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This will permanently delete the receptionist's account and data. This action cannot be undone.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </TableCell>
        </TableRow>
    );
};

export function ReceptionistsList() {
    const { userData, loading: authLoading } = useAuth();
    const router = useRouter();
    const [receptionists, setReceptionists] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && userData?.role !== 'admin') {
            router.replace('/appointments');
        }
    }, [userData, authLoading, router]);

    useEffect(() => {
        if (userData?.role === 'admin') {
            const q = query(collection(db, 'users'), where('role', '==', 'receptionist'));
            const unsubscribe = onSnapshot(q, (querySnapshot) => {
                const users: UserData[] = [];
                querySnapshot.forEach((doc) => {
                    users.push({ uid: doc.id, ...doc.data() } as UserData);
                });
                setReceptionists(users);
                setLoading(false);
            });
            return () => unsubscribe();
        }
    }, [userData]);

    if (authLoading || userData?.role !== 'admin') {
        return (
            <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-4 w-full" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-40 w-full" />
                </CardContent>
            </Card>
        );
    }
    
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>All Receptionists</CardTitle>
                    <CardDescription>A list of all receptionist accounts.</CardDescription>
                </div>
                <AddReceptionistDialog>
                    <Button>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add Receptionist
                    </Button>
                </AddReceptionistDialog>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>User</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {[...Array(3)].map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Skeleton className="h-10 w-10 rounded-full" />
                                            <div>
                                                <Skeleton className="h-5 w-24 mb-1" />
                                                <Skeleton className="h-4 w-40" />
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Skeleton className="h-8 w-8 ml-auto" />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                ) : receptionists.length > 0 ? (
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>User</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {receptionists.map((r) => (
                                <ReceptionistRow key={r.uid} receptionist={r} />
                            ))}
                        </TableBody>
                    </Table>
                ) : (
                    <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/50 p-12 text-center">
                        <Users className="h-12 w-12 text-muted-foreground" />
                        <h3 className="mt-4 text-lg font-semibold">No Receptionists Found</h3>
                        <p className="text-muted-foreground">Click "Add Receptionist" to create the first account.</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
