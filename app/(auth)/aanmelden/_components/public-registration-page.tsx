"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
    User,
    Building,
    Calendar,
    FileText,
    Phone,
    Mail,
    Shield,
    Home,
    Heart,
    AlertCircle,
    CheckCircle,
    ClipboardList,
    HeartPulse,
    ArrowLeft,
    Plus,
    Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { DatePickerInput } from "@/components/ui/date-picker-input";
import Routes from "@/common/routes";

// Form validation schema
const registrationSchema = z.object({
    // Client Information
    firstName: z.string().min(2, "Voornaam is verplicht"),
    lastName: z.string().min(2, "Achternaam is verplicht"),
    bsn: z.string().min(9, "BSN moet 9 cijfers bevatten").max(9),
    dateOfBirth: z.string().min(1, "Geboortedatum is verplicht"),
    gender: z.enum(["male", "female", "other"], {
        message: "Geslacht is verplicht",
    }),

    // Referrer Information
    orgName: z.string().min(2, "Organisatienaam is verplicht"),
    orgContactPerson: z.string().min(2, "Contactpersoon is verplicht"),
    orgPhoneNumber: z.string().min(10, "Geldig telefoonnummer is verplicht"),
    orgEmail: z.string().email("Geldig e-mailadres is verplicht"),

    // Care Details
    careType: z.enum([
        "protected_living",
        "semi_independent_living",
        "independent_assisted_living",
        "ambulatory_care"
    ], {
        message: "Zorgvorm is verplicht",
    }),
    registrationDate: z.string().min(1, "Aanmelddatum is verplicht"),
    registrationReason: z.string().min(10, "Reden moet minimaal 10 karakters bevatten"),
    additionalNotes: z.string().optional(),
});

type RegistrationFormData = z.infer<typeof registrationSchema>;

// Care types configuration
const zorgvormen = [
    { value: "protected_living", label: "Beschermd Wonen 24/7", icon: Shield, color: "text-purple-400" },
    { value: "semi_independent_living", label: "Semi Zelfstandig Wonen", icon: Home, color: "text-blue-400" },
    { value: "independent_assisted_living", label: "Zelfstandig Begeleid Wonen", icon: Heart, color: "text-pink-400" },
    { value: "ambulatory_care", label: "Ambulante begeleiding", icon: User, color: "text-emerald-400" },
];

export default function PublicRegistrationPage() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitSuccess, setSubmitSuccess] = useState(false);

    const form = useForm<RegistrationFormData>({
        resolver: zodResolver(registrationSchema),
        defaultValues: {
            firstName: "",
            lastName: "",
            bsn: "",
            dateOfBirth: "",
            gender: undefined,
            orgName: "",
            orgContactPerson: "",
            orgPhoneNumber: "",
            orgEmail: "",
            careType: undefined,
            registrationDate: new Date().toISOString().split('T')[0],
            registrationReason: "",
            additionalNotes: "",
        },
    });

    const onSubmit = async (values: RegistrationFormData) => {
        setIsSubmitting(true);
        setSubmitError(null);

        try {
            // TODO: Integrate with backend API when ready
            console.log("Registration data:", values);

            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500));

            setSubmitSuccess(true);
            form.reset();
        } catch (error: any) {
            console.error('Error submitting registration:', error);
            setSubmitError(error.response?.data?.message || "Er is een fout opgetreden bij het verzenden van de aanmelding.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (submitSuccess) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-md"
                >
                    <Card className="bg-slate-900/50 backdrop-blur-sm border-slate-700 shadow-2xl">
                        <CardContent className="pt-8">
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                                className="flex justify-center mb-6"
                            >
                                <div className="p-4 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-full">
                                    <CheckCircle className="h-16 w-16 text-green-400" />
                                </div>
                            </motion.div>
                            <h2 className="text-2xl font-bold text-white text-center mb-2">
                                Aanmelding Verzonden!
                            </h2>
                            <p className="text-slate-400 text-center mb-6">
                                Bedankt voor uw aanmelding. Wij nemen zo spoedig mogelijk contact met u op.
                            </p>
                            <div className="flex flex-col gap-3">
                                <Button
                                    onClick={() => setSubmitSuccess(false)}
                                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                                >
                                    <Plus className="h-4 w-4 mr-2" />
                                    Nieuwe Aanmelding
                                </Button>
                                <Link href={Routes.Auth.Login}>
                                    <Button
                                        variant="outline"
                                        className="w-full border-slate-700 text-slate-300 hover:bg-slate-800"
                                    >
                                        <ArrowLeft className="h-4 w-4 mr-2" />
                                        Terug naar Inloggen
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-8 px-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-4xl mx-auto"
            >
                {/* Header */}
                <div className="mb-8">
                    <Link href={Routes.Auth.Login}>
                        <Button
                            variant="ghost"
                            className="text-slate-400 hover:text-white mb-4"
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Terug naar Inloggen
                        </Button>
                    </Link>

                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="space-y-4"
                    >
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl">
                                <HeartPulse className="h-8 w-8 text-white" />
                            </div>
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                                Zorgcoördinatie
                            </h1>
                        </div>
                        <h2 className="text-xl font-semibold text-white">
                            Cliënt <span className="text-purple-300">Aanmelding</span>
                        </h2>
                        <p className="text-slate-400">
                            Vul het onderstaande formulier in om een nieuwe cliënt aan te melden voor zorg.
                        </p>
                    </motion.div>
                </div>

                {/* Registration Form */}
                <Card className="bg-slate-900/50 backdrop-blur-sm border-slate-700 shadow-2xl">
                    <CardHeader>
                        <CardTitle className="text-xl font-semibold text-white flex items-center gap-2">
                            <ClipboardList className="h-5 w-5 text-purple-400" />
                            Aanmeldingsformulier
                        </CardTitle>
                        <CardDescription className="text-slate-400">
                            Velden met een * zijn verplicht
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                {/* Error Message */}
                                <AnimatePresence>
                                    {submitError && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg"
                                        >
                                            <div className="flex items-center gap-2 text-red-400">
                                                <AlertCircle className="h-5 w-5" />
                                                <span>{submitError}</span>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Client Information Section */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 }}
                                    className="space-y-4"
                                >
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                                            <User className="h-5 w-5 text-purple-400" />
                                        </div>
                                        <h3 className="text-lg font-semibold text-white">Cliëntgegevens</h3>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormField
                                            control={form.control}
                                            name="firstName"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-slate-300">Voornaam *</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="Voornaam"
                                                            className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage className="text-red-400" />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="lastName"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-slate-300">Achternaam *</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="Achternaam"
                                                            className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage className="text-red-400" />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="dateOfBirth"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-slate-300">Geboortedatum *</FormLabel>
                                                    <FormControl>
                                                        <DatePickerInput
                                                            value={field.value ? new Date(field.value) : undefined}
                                                            onChange={(date) => {
                                                                if (date) {
                                                                    const year = date.getFullYear();
                                                                    const month = String(date.getMonth() + 1).padStart(2, '0');
                                                                    const day = String(date.getDate()).padStart(2, '0');
                                                                    field.onChange(`${year}-${month}-${day}`);
                                                                } else {
                                                                    field.onChange("");
                                                                }
                                                            }}
                                                            placeholder="Selecteer geboortedatum"
                                                        />
                                                    </FormControl>
                                                    <FormMessage className="text-red-400" />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="gender"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-slate-300">Geslacht *</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                                                                <SelectValue placeholder="Selecteer geslacht" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent className="bg-slate-800 border-slate-700">
                                                            <SelectItem value="male" className="text-white hover:bg-slate-700">Man</SelectItem>
                                                            <SelectItem value="female" className="text-white hover:bg-slate-700">Vrouw</SelectItem>
                                                            <SelectItem value="other" className="text-white hover:bg-slate-700">Anders</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage className="text-red-400" />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <FormField
                                        control={form.control}
                                        name="bsn"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-slate-300">BSN *</FormLabel>
                                                <FormControl>
                                                    <div className="relative">
                                                        <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                                                        <Input
                                                            placeholder="123456789"
                                                            maxLength={9}
                                                            className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 pl-10"
                                                            {...field}
                                                        />
                                                    </div>
                                                </FormControl>
                                                <FormMessage className="text-red-400" />
                                            </FormItem>
                                        )}
                                    />
                                </motion.div>

                                {/* Referrer Information Section */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                    className="space-y-4"
                                >
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                                            <Building className="h-5 w-5 text-blue-400" />
                                        </div>
                                        <h3 className="text-lg font-semibold text-white">Verwijzende Instantie</h3>
                                    </div>

                                    <FormField
                                        control={form.control}
                                        name="orgName"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-slate-300">Naam Organisatie *</FormLabel>
                                                <FormControl>
                                                    <div className="relative">
                                                        <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                                                        <Input
                                                            placeholder="Naam van uw organisatie"
                                                            className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 pl-10"
                                                            {...field}
                                                        />
                                                    </div>
                                                </FormControl>
                                                <FormMessage className="text-red-400" />
                                            </FormItem>
                                        )}
                                    />

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <FormField
                                            control={form.control}
                                            name="orgContactPerson"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-slate-300">Contactpersoon *</FormLabel>
                                                    <FormControl>
                                                        <div className="relative">
                                                            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                                                            <Input
                                                                placeholder="Naam contactpersoon"
                                                                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 pl-10"
                                                                {...field}
                                                            />
                                                        </div>
                                                    </FormControl>
                                                    <FormMessage className="text-red-400" />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="orgPhoneNumber"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-slate-300">Telefoonnummer *</FormLabel>
                                                    <FormControl>
                                                        <div className="relative">
                                                            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                                                            <Input
                                                                placeholder="06-12345678"
                                                                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 pl-10"
                                                                {...field}
                                                            />
                                                        </div>
                                                    </FormControl>
                                                    <FormMessage className="text-red-400" />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="orgEmail"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-slate-300">E-mailadres *</FormLabel>
                                                    <FormControl>
                                                        <div className="relative">
                                                            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-500" />
                                                            <Input
                                                                type="email"
                                                                placeholder="email@organisatie.nl"
                                                                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 pl-10"
                                                                {...field}
                                                            />
                                                        </div>
                                                    </FormControl>
                                                    <FormMessage className="text-red-400" />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                </motion.div>

                                {/* Care Details Section */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3 }}
                                    className="space-y-4"
                                >
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="p-2 rounded-lg bg-gradient-to-r from-emerald-500/20 to-green-500/20">
                                            <Calendar className="h-5 w-5 text-emerald-400" />
                                        </div>
                                        <h3 className="text-lg font-semibold text-white">Aanmelding Voor</h3>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormField
                                            control={form.control}
                                            name="careType"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-slate-300">Zorgvorm *</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                                                                <SelectValue placeholder="Selecteer zorgvorm" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent className="bg-slate-800 border-slate-700">
                                                            {zorgvormen.map((zorg) => {
                                                                const Icon = zorg.icon;
                                                                return (
                                                                    <SelectItem
                                                                        key={zorg.value}
                                                                        value={zorg.value}
                                                                        className="text-white hover:bg-slate-700"
                                                                    >
                                                                        <div className="flex items-center gap-2">
                                                                            <Icon className={`h-4 w-4 ${zorg.color}`} />
                                                                            {zorg.label}
                                                                        </div>
                                                                    </SelectItem>
                                                                );
                                                            })}
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage className="text-red-400" />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="registrationDate"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-slate-300">Aanmelddatum *</FormLabel>
                                                    <FormControl>
                                                        <DatePickerInput
                                                            value={field.value ? new Date(field.value) : undefined}
                                                            onChange={(date) => {
                                                                if (date) {
                                                                    const year = date.getFullYear();
                                                                    const month = String(date.getMonth() + 1).padStart(2, '0');
                                                                    const day = String(date.getDate()).padStart(2, '0');
                                                                    field.onChange(`${year}-${month}-${day}`);
                                                                } else {
                                                                    field.onChange("");
                                                                }
                                                            }}
                                                            placeholder="Selecteer aanmelddatum"
                                                        />
                                                    </FormControl>
                                                    <FormMessage className="text-red-400" />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                </motion.div>

                                {/* Reason and Notes Section */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.4 }}
                                    className="space-y-4"
                                >
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="p-2 rounded-lg bg-gradient-to-r from-amber-500/20 to-yellow-500/20">
                                            <FileText className="h-5 w-5 text-amber-400" />
                                        </div>
                                        <h3 className="text-lg font-semibold text-white">Aanvullende Informatie</h3>
                                    </div>

                                    <FormField
                                        control={form.control}
                                        name="registrationReason"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-slate-300">Reden van Aanmelding *</FormLabel>
                                                <FormControl>
                                                    <Textarea
                                                        placeholder="Beschrijf de reden van aanmelding en relevante achtergrond informatie..."
                                                        className="min-h-[120px] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage className="text-red-400" />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="additionalNotes"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-slate-300">Bijzonderheden (optioneel)</FormLabel>
                                                <FormControl>
                                                    <Textarea
                                                        placeholder="Eventuele bijzonderheden of opmerkingen..."
                                                        className="min-h-[100px] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage className="text-red-400" />
                                            </FormItem>
                                        )}
                                    />
                                </motion.div>

                                {/* Submit Button */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5 }}
                                    className="pt-4 border-t border-slate-700"
                                >
                                    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                        <Button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold h-12"
                                        >
                                            {isSubmitting ? (
                                                <>
                                                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                                                    Bezig met verzenden...
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle className="h-5 w-5 mr-2" />
                                                    Aanmelding Verzenden
                                                </>
                                            )}
                                        </Button>
                                    </motion.div>
                                </motion.div>
                            </form>
                        </Form>
                    </CardContent>
                </Card>

                {/* Footer */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="mt-8 text-center"
                >
                    <p className="text-sm text-slate-500">
                        Al een account?{" "}
                        <Link
                            href={Routes.Auth.Login}
                            className="text-purple-400 hover:text-purple-300 underline"
                        >
                            Inloggen
                        </Link>
                    </p>
                    <p className="text-xs text-slate-600 mt-2">
                        Door een aanmelding te verzenden, gaat u akkoord met onze{" "}
                        <Button type="button" variant="link" className="text-slate-500 p-0 h-auto text-xs">
                            Algemene Voorwaarden
                        </Button>{" "}
                        en{" "}
                        <Button type="button" variant="link" className="text-slate-500 p-0 h-auto text-xs">
                            Privacybeleid
                        </Button>
                    </p>
                </motion.div>
            </motion.div>
        </div>
    );
}
