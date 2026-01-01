"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
    Users,
    Plus,
    Search,
    Mail,
    Phone,
    MapPin,
    Calendar,
    MoreVertical,
    Edit,
    Trash2,
    Eye,
    Award,
    Loader2,
    AlertCircle,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CoordinatorFormDrawer } from "./_components/coordinator-form-drawer";
import { CoordinatorDetailsDrawer } from "./_components/coordinator-details-drawer";
import { PaginationFooter } from "@/components/ui/pagination-footer";
import { getEmployees, deleteEmployee } from "@/lib/services/employees";
import { Employee } from "@/lib/types/employees";

// ============ TYPES ============
const ContractTypeLabels: Record<string, string> = {
    payroll_service: "Loondienst",
    self_employed: "ZZP",
};

export interface Coordinator {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    location: string;
    role: string;
    contractType: "self_employed" | "payroll_service";
    hours: number;
    status: "active" | "inactive" | "pending";
    avatar?: string;
    joinedDate: string;
    clientsManaged: number;
    completedIntakes: number;
    pendingActions: number;
}

// Helper to convert Employee to Coordinator (for display purposes)
function employeeToCoordinator(employee: Employee): Coordinator {
    return {
        id: employee.id,
        firstName: employee.firstName,
        lastName: employee.lastName,
        email: employee.email || "",
        phone: employee.phoneNumber || "",
        location: employee.locationName || "-",
        role: "Coördinator",
        contractType: employee.contractType === "payroll_service" ? "payroll_service" : "self_employed",
        hours: employee.contractHours || 0,
        status: "active",
        joinedDate: employee.dateOfBirth || new Date().toISOString(),
        clientsManaged: employee.clientCount || 0,
        completedIntakes: 0,
        pendingActions: 0,
    };
}

const PAGE_SIZE = 10;

// ============ COMPONENT ============
export default function CoordinatorsPage() {
    const [searchQuery, setSearchQuery] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [isFormDrawerOpen, setIsFormDrawerOpen] = useState(false);
    const [isDetailsDrawerOpen, setIsDetailsDrawerOpen] = useState(false);
    const [selectedCoordinator, setSelectedCoordinator] = useState<Coordinator | null>(null);
    const [deleteConfirmCoordinator, setDeleteConfirmCoordinator] = useState<Coordinator | null>(null);

    // API state
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isDeleting, setIsDeleting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);

    // Debounce search input
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchQuery);
            setCurrentPage(1); // Reset to first page on search
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    // Fetch employees from API
    const fetchEmployees = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await getEmployees({
                page: currentPage,
                page_size: PAGE_SIZE,
                search: debouncedSearch || undefined,
            });
            setEmployees(response.data);
            setTotalPages(response.totalPages);
            setTotalCount(response.totalCount);
        } catch (err) {
            console.error("Failed to fetch employees:", err);
            setError(err instanceof Error ? err.message : "Er is een fout opgetreden bij het ophalen van coördinatoren");
        } finally {
            setIsLoading(false);
        }
    }, [currentPage, debouncedSearch]);

    useEffect(() => {
        fetchEmployees();
    }, [fetchEmployees]);

    // Convert employees to coordinators for display
    const coordinators = employees.map(employeeToCoordinator);

    // Stats (based on totalCount from API)
    const stats = {
        total: totalCount,
        totalClients: employees.reduce((sum, e) => sum + (e.clientCount || 0), 0),
    };

    const handleEdit = (coordinator: Coordinator) => {
        setSelectedCoordinator(coordinator);
        setIsFormDrawerOpen(true);
    };

    const handleView = (coordinator: Coordinator) => {
        setSelectedCoordinator(coordinator);
        setIsDetailsDrawerOpen(true);
    };

    const handleDelete = (coordinator: Coordinator) => {
        setDeleteConfirmCoordinator(coordinator);
    };

    const confirmDelete = async () => {
        if (!deleteConfirmCoordinator) return;

        setIsDeleting(true);
        // Don't clear error here, we might want to show it in the dialog if needed, 
        // or just let the page error handler catch it if it's critical. 
        // For now, let's just log it and potentially re-throw or handle UI wise.

        try {
            await deleteEmployee(deleteConfirmCoordinator.id);
            setDeleteConfirmCoordinator(null);
            // Refresh list after delete
            fetchEmployees();
        } catch (err) {
            console.error("Failed to delete employee:", err);
            // Ideally show a toast or error in the dialog
            // Since we rely on page error or form error, we might set the page error for now
            setError(err instanceof Error ? err.message : "Er is een fout opgetreden bij het verwijderen");
        } finally {
            setIsDeleting(false);
        }
    };

    const handleCreateNew = () => {
        setSelectedCoordinator(null);
        setIsFormDrawerOpen(true);
    };

    const handleSaveCoordinator = (data: Partial<Coordinator>) => {
        console.log("Saving coordinator:", data);
        setIsFormDrawerOpen(false);
        // Refresh list after save
        fetchEmployees();
    };

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    const getContractTypeColor = (contractType: string) => {
        return contractType === "payroll_service"
            ? "bg-blue-500/20 text-blue-400 border-blue-500/30"
            : "bg-purple-500/20 text-purple-400 border-purple-500/30";
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                        Coördinatoren Beheer
                    </h1>
                    <p className="text-slate-400 mt-2">
                        Beheer coördinatoren en hun accounts in het systeem
                    </p>
                </div>
                <Button
                    onClick={handleCreateNew}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white"
                >
                    <Plus className="h-4 w-4 mr-2" />
                    Nieuwe Coördinator
                </Button>
            </motion.div>

            {/* Stats Cards */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
                <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-400">Totaal Coördinatoren</p>
                                <p className="text-2xl font-bold text-white mt-1">
                                    {isLoading ? "-" : stats.total}
                                </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                                <Users className="h-5 w-5 text-purple-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-400">Totaal Cliënten</p>
                                <p className="text-2xl font-bold text-white mt-1">
                                    {isLoading ? "-" : stats.totalClients}
                                </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20">
                                <Award className="h-5 w-5 text-blue-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Search */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex flex-col md:flex-row gap-4"
            >
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <Input
                        placeholder="Zoek op naam..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
                    />
                </div>
            </motion.div>

            {/* Coordinators Table */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
            >
                <Card className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm border-slate-800">
                    <CardContent className="p-0">
                        {isLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
                                <span className="ml-3 text-slate-400">Laden...</span>
                            </div>
                        ) : error ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <AlertCircle className="h-12 w-12 text-red-400 mb-4" />
                                <h3 className="text-lg font-medium text-slate-300">
                                    Fout bij laden
                                </h3>
                                <p className="text-slate-500 mt-1 text-center max-w-md">
                                    {error}
                                </p>
                                <Button
                                    onClick={fetchEmployees}
                                    variant="outline"
                                    className="mt-4 border-slate-700 text-slate-300 hover:text-white"
                                >
                                    Opnieuw proberen
                                </Button>
                            </div>
                        ) : coordinators.length === 0 ? (
                            <div className="text-center py-12">
                                <Users className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-slate-300">
                                    Geen coördinatoren gevonden
                                </h3>
                                <p className="text-slate-500 mt-1">
                                    {debouncedSearch ? "Probeer een andere zoekopdracht" : "Er zijn nog geen coördinatoren toegevoegd"}
                                </p>
                            </div>
                        ) : (
                            <>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="border-b border-slate-800">
                                            <tr>
                                                <th className="text-left p-4 text-sm font-medium text-slate-400">
                                                    Coördinator
                                                </th>
                                                <th className="text-left p-4 text-sm font-medium text-slate-400">
                                                    Contact
                                                </th>
                                                <th className="text-left p-4 text-sm font-medium text-slate-400">
                                                    Locatie
                                                </th>
                                                <th className="text-left p-4 text-sm font-medium text-slate-400">
                                                    Contract & Uren
                                                </th>
                                                <th className="text-left p-4 text-sm font-medium text-slate-400">
                                                    Cliënten
                                                </th>
                                                <th className="text-right p-4 text-sm font-medium text-slate-400">
                                                    Acties
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-800">
                                            {coordinators.map((coordinator, index) => (
                                                <motion.tr
                                                    key={coordinator.id}
                                                    initial={{ opacity: 0, y: 20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: index * 0.05 }}
                                                    className="hover:bg-slate-800/30 transition-colors cursor-pointer"
                                                    onClick={() => handleView(coordinator)}
                                                >
                                                    <td className="p-4">
                                                        <div className="flex items-center gap-3">
                                                            <Avatar className="h-10 w-10 border-2 border-purple-500/20">
                                                                <AvatarImage src={coordinator.avatar} />
                                                                <AvatarFallback className="bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm">
                                                                    {coordinator.firstName[0] || "?"}
                                                                    {coordinator.lastName[0] || "?"}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                            <div>
                                                                <p className="font-medium text-white">
                                                                    {coordinator.firstName} {coordinator.lastName}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="space-y-1">
                                                            {coordinator.email && (
                                                                <div className="flex items-center gap-2 text-sm text-slate-300">
                                                                    <Mail className="h-3.5 w-3.5 text-slate-500" />
                                                                    {coordinator.email}
                                                                </div>
                                                            )}
                                                            {coordinator.phone && (
                                                                <div className="flex items-center gap-2 text-sm text-slate-300">
                                                                    <Phone className="h-3.5 w-3.5 text-slate-500" />
                                                                    {coordinator.phone}
                                                                </div>
                                                            )}
                                                            {!coordinator.email && !coordinator.phone && (
                                                                <span className="text-sm text-slate-500">-</span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="flex items-center gap-2">
                                                            <MapPin className="h-4 w-4 text-slate-500" />
                                                            <span className="text-white">{coordinator.location}</span>
                                                        </div>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="space-y-1">
                                                            <Badge className={`border ${getContractTypeColor(coordinator.contractType)}`}>
                                                                {ContractTypeLabels[coordinator.contractType] || coordinator.contractType}
                                                            </Badge>
                                                            {coordinator.hours > 0 && (
                                                                <p className="text-sm text-slate-400">
                                                                    {coordinator.hours} uur/week
                                                                </p>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="text-slate-300">
                                                            <span className="font-medium text-white">{coordinator.clientsManaged}</span> cliënten
                                                        </div>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <DropdownMenu>
                                                                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        className="h-8 w-8 text-slate-400 hover:text-white hover:bg-slate-800"
                                                                    >
                                                                        <MoreVertical className="h-4 w-4" />
                                                                    </Button>
                                                                </DropdownMenuTrigger>
                                                                <DropdownMenuContent align="end" className="bg-slate-900 border-slate-700">
                                                                    <DropdownMenuItem
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            handleView(coordinator);
                                                                        }}
                                                                        className="text-slate-300 hover:text-white hover:bg-slate-800/50 cursor-pointer"
                                                                    >
                                                                        <Eye className="mr-2 h-4 w-4" />
                                                                        Bekijken
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            handleEdit(coordinator);
                                                                        }}
                                                                        className="text-slate-300 hover:text-white hover:bg-slate-800/50 cursor-pointer"
                                                                    >
                                                                        <Edit className="mr-2 h-4 w-4" />
                                                                        Bewerken
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuSeparator className="bg-slate-700" />
                                                                    <DropdownMenuItem
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            handleDelete(coordinator);
                                                                        }}
                                                                        className="text-red-400 hover:text-red-300 hover:bg-red-900/20 cursor-pointer"
                                                                    >
                                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                                        Verwijderen
                                                                    </DropdownMenuItem>
                                                                </DropdownMenuContent>
                                                            </DropdownMenu>
                                                        </div>
                                                    </td>
                                                </motion.tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <div className="p-4">
                                    <PaginationFooter
                                        currentPage={currentPage}
                                        totalPages={totalPages}
                                        totalItems={totalCount}
                                        itemsOnPage={coordinators.length}
                                        onPageChange={handlePageChange}
                                        itemLabel="coördinatoren"
                                    />
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>
            </motion.div>

            {/* Coordinator Form Drawer */}
            <CoordinatorFormDrawer
                isOpen={isFormDrawerOpen}
                onClose={() => setIsFormDrawerOpen(false)}
                coordinator={selectedCoordinator}
                onSave={handleSaveCoordinator}
            />

            {/* Coordinator Details Drawer */}
            <CoordinatorDetailsDrawer
                isOpen={isDetailsDrawerOpen}
                onClose={() => setIsDetailsDrawerOpen(false)}
                coordinator={selectedCoordinator}
                onEdit={(coordinator) => {
                    setIsDetailsDrawerOpen(false);
                    handleEdit(coordinator);
                }}
            />

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={!!deleteConfirmCoordinator}
                onOpenChange={(open) => !isDeleting && setDeleteConfirmCoordinator(open ? deleteConfirmCoordinator : null)}
            >
                <DialogContent className="bg-slate-900 border-slate-800">
                    <DialogHeader>
                        <DialogTitle className="text-white">Coördinator Verwijderen</DialogTitle>
                        <DialogDescription className="text-slate-400">
                            Weet je zeker dat je {deleteConfirmCoordinator?.firstName}{" "}
                            {deleteConfirmCoordinator?.lastName} wilt verwijderen? Deze actie kan niet
                            ongedaan worden gemaakt.
                            {deleteConfirmCoordinator && deleteConfirmCoordinator.clientsManaged > 0 && (
                                <span className="block mt-2 text-amber-400">
                                    Let op: Deze coördinator beheert momenteel{" "}
                                    {deleteConfirmCoordinator.clientsManaged} cliënt(en).
                                </span>
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setDeleteConfirmCoordinator(null)}
                            disabled={isDeleting}
                            className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800"
                        >
                            Annuleren
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={confirmDelete}
                            disabled={isDeleting}
                            className="bg-red-600 hover:bg-red-500"
                        >
                            {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verwijderen"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}