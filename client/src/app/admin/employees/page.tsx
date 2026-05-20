"use client";

import { useState } from "react";

import {
  Users,
  Search,
  Bell,
  Plus,
  Edit,
  Trash2,
  X,
  Check,
  UserPlus,
  Mail,
  Phone,
  Calendar,
  Briefcase,
  MoreVertical,
  Eye,
  UserCheck,
  UserX,
  Filter,
  Download,
  Upload,
  Shield,
  Clock,
  Award,
  Stethoscope,
  Syringe,
  Heart,
  Baby,
  Activity,
} from "lucide-react";
import Sidebar from "@/compenents/Sidebar/page";

// Employee type definition
interface Employee {
  id: string;
  name: string;
  role: "Médecin Généraliste" | "Infirmier" | "Infirmière";
  email: string;
  phone: string;
  department: string;
  hireDate: string;
  status: "Actif" | "Inactif" | "En congé";
  hours: string;
  initials: string;
  specialty?: string;
  shift?: string;
  cin?: string;
  ville?: string;
}

// Moroccan medical staff data
const initialEmployees: Employee[] = [
  {
    id: "1",
    name: "Dr. Fatima Zahra Benjelloun",
    role: "Médecin Généraliste",
    email: "f.benjelloun@medcare.ma",
    phone: "+212 6 61 23 45 67",
    department: "Médecine Générale",
    hireDate: "2019-03-15",
    status: "Actif",
    hours: "40h",
    initials: "FB",
    specialty: "Médecine Familiale",
    shift: "Matin",
    cin: "BE123456",
    ville: "Casablanca",
  },
  {
    id: "2",
    name: "Dr. Mohamed Amine Alaoui",
    role: "Médecin Généraliste",
    email: "m.alaoui@medcare.ma",
    phone: "+212 6 62 34 56 78",
    department: "Médecine Générale",
    hireDate: "2020-01-10",
    status: "Actif",
    hours: "35h",
    initials: "MA",
    specialty: "Médecine Préventive",
    shift: "Après-midi",
    cin: "AL789012",
    ville: "Rabat",
  },
  {
    id: "3",
    name: "Dr. Khadija Tazi",
    role: "Médecin Généraliste",
    email: "k.tazi@medcare.ma",
    phone: "+212 6 63 45 67 89",
    department: "Médecine Générale",
    hireDate: "2018-06-20",
    status: "Actif",
    hours: "38h",
    initials: "KT",
    specialty: "Gériatrie",
    shift: "Matin",
    cin: "TA345678",
    ville: "Fès",
  },
  {
    id: "4",
    name: "Dr. Youssef Benali",
    role: "Médecin Généraliste",
    email: "y.benali@medcare.ma",
    phone: "+212 6 64 56 78 90",
    department: "Médecine Générale",
    hireDate: "2021-09-05",
    status: "Actif",
    hours: "42h",
    initials: "YB",
    specialty: "Médecine du Sport",
    shift: "Nuit",
    cin: "BE901234",
    ville: "Marrakech",
  },
  {
    id: "5",
    name: "Dr. Nadia El Fassi",
    role: "Médecin Généraliste",
    email: "n.elfassi@medcare.ma",
    phone: "+212 6 65 67 89 01",
    department: "Médecine Générale",
    hireDate: "2017-11-12",
    status: "En congé",
    hours: "0h",
    initials: "NF",
    specialty: "Nutrition Clinique",
    shift: "—",
    cin: "EL567890",
    ville: "Tanger",
  },
  {
    id: "6",
    name: "Rachid El Mansouri",
    role: "Infirmier",
    email: "r.elmansouri@medcare.ma",
    phone: "+212 6 66 78 90 12",
    department: "Soins Infirmiers",
    hireDate: "2020-04-18",
    status: "Actif",
    hours: "36h",
    initials: "RM",
    specialty: "Soins Intensifs",
    shift: "Après-midi",
    cin: "MA123456",
    ville: "Casablanca",
  },
  {
    id: "7",
    name: "Samira Belkacem",
    role: "Infirmière",
    email: "s.belkacem@medcare.ma",
    phone: "+212 6 67 89 01 23",
    department: "Soins Infirmiers",
    hireDate: "2019-08-22",
    status: "Actif",
    hours: "38h",
    initials: "SB",
    specialty: "Pédiatrie",
    shift: "Matin",
    cin: "BE234567",
    ville: "Rabat",
  },
  {
    id: "8",
    name: "Karim Idrissi",
    role: "Infirmier",
    email: "k.idrissi@medcare.ma",
    phone: "+212 6 68 90 12 34",
    department: "Soins Infirmiers",
    hireDate: "2021-01-30",
    status: "Actif",
    hours: "40h",
    initials: "KI",
    specialty: "Urgences",
    shift: "Nuit",
    cin: "ID901234",
    ville: "Fès",
  },
  {
    id: "9",
    name: "Fatima Ezzahra Nouar",
    role: "Infirmière",
    email: "f.nouar@medcare.ma",
    phone: "+212 6 69 01 23 45",
    department: "Soins Infirmiers",
    hireDate: "2018-12-15",
    status: "Actif",
    hours: "35h",
    initials: "FN",
    specialty: "Maternité",
    shift: "Matin",
    cin: "NO345678",
    ville: "Marrakech",
  },
  {
    id: "10",
    name: "Hicham Berrada",
    role: "Infirmier",
    email: "h.berrada@medcare.ma",
    phone: "+212 6 70 12 34 56",
    department: "Soins Infirmiers",
    hireDate: "2022-03-10",
    status: "Actif",
    hours: "38h",
    initials: "HB",
    specialty: "Bloc Opératoire",
    shift: "Après-midi",
    cin: "BE789012",
    ville: "Tanger",
  },
  {
    id: "11",
    name: "Naima El Bouazzaoui",
    role: "Infirmière",
    email: "n.elbouazzaoui@medcare.ma",
    phone: "+212 6 71 23 45 67",
    department: "Soins Infirmiers",
    hireDate: "2020-07-19",
    status: "En congé",
    hours: "0h",
    initials: "NE",
    specialty: "Gérontologie",
    shift: "—",
    cin: "BO456789",
    ville: "Agadir",
  },
  {
    id: "12",
    name: "Dr. Hassan Bennani",
    role: "Médecin Généraliste",
    email: "h.bennani@medcare.ma",
    phone: "+212 6 72 34 56 78",
    department: "Médecine Générale",
    hireDate: "2019-10-25",
    status: "Actif",
    hours: "40h",
    initials: "HB",
    specialty: "Médecine Scolaire",
    shift: "Matin",
    cin: "BE567890",
    ville: "Meknès",
  },
];

const departments = [
  "Médecine Générale",
  "Soins Infirmiers",
];

const roles = ["Médecin Généraliste", "Infirmier", "Infirmière"];

const statuses = ["Actif", "Inactif", "En congé"];

const villesMaroc = [
  "Casablanca",
  "Rabat",
  "Fès",
  "Marrakech",
  "Tanger",
  "Agadir",
  "Meknès",
  "Oujda",
  "Tétouan",
  "Salé",
];

function StatCard({ title, value, subtitle, icon: Icon, accent, bg }: any) {
  return (
    <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-pink-100/70">
      <div className="flex items-center justify-between gap-4">
        <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${bg}`}>
          <Icon className={`h-7 w-7 ${accent}`} />
        </div>
        <div className="h-10 w-20 rounded-full bg-gradient-to-r from-pink-100 via-fuchsia-200 to-pink-500 opacity-60" />
      </div>
      <div className="mt-5">
        <p className="text-sm font-semibold text-slate-500">{title}</p>
        <h3 className={`mt-1 text-3xl font-extrabold ${accent}`}>{value}</h3>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}

function Avatar({ initials, size = "md" }: { initials: string; size?: "sm" | "md" | "lg" }) {
  const sizes = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-12 w-12 text-base",
  };
  return (
    <div className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-fuchsia-600 font-bold text-white shadow-sm shadow-pink-200 ${sizes[size]}`}>
      {initials}
    </div>
  );
}

function EmployeeModal({ isOpen, onClose, onSave, employee, isEditing }: any) {
  const [formData, setFormData] = useState(
    employee || {
      name: "",
      role: "Médecin Généraliste",
      email: "",
      phone: "",
      department: "Médecine Générale",
      hireDate: new Date().toISOString().split("T")[0],
      status: "Actif",
      specialty: "",
      shift: "Matin",
      cin: "",
      ville: "Casablanca",
    }
  );

  if (!isOpen) return null;

  const generatePhoneNumber = () => {
    const prefixes = ["61", "62", "63", "64", "65", "66", "67", "68", "69", "70", "71", "72"];
    const randomPrefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const randomSuffix = Math.floor(Math.random() * 10000000).toString().padStart(7, '0');
    return `+212 6 ${randomPrefix} ${randomSuffix.slice(0, 2)} ${randomSuffix.slice(2, 4)} ${randomSuffix.slice(4, 6)}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const initials = formData.name
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
    
    const phoneNumber = formData.phone || generatePhoneNumber();
    
    onSave({ ...formData, id: employee?.id || Date.now().toString(), initials, phone: phoneNumber });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1 text-slate-400 hover:bg-pink-50 hover:text-[#ec008c]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-100">
            <UserPlus className="h-6 w-6 text-[#ec008c]" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-950">
            {isEditing ? "Modifier l'employé" : "Ajouter un employé"}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Nom complet</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full rounded-2xl border border-pink-100 px-4 py-2 outline-none focus:border-[#ec008c] focus:ring-1 focus:ring-[#ec008c]"
                placeholder="Dr. Fatima Zahra Benjelloun"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Rôle</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full rounded-2xl border border-pink-100 px-4 py-2 outline-none focus:border-[#ec008c] focus:ring-1 focus:ring-[#ec008c]"
              >
                {roles.map((role) => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full rounded-2xl border border-pink-100 px-4 py-2 outline-none focus:border-[#ec008c] focus:ring-1 focus:ring-[#ec008c]"
                placeholder="prenom.nom@medcare.ma"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Téléphone (Maroc)</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full rounded-2xl border border-pink-100 px-4 py-2 outline-none focus:border-[#ec008c] focus:ring-1 focus:ring-[#ec008c]"
                placeholder="+212 6 12 34 56 78"
              />
              <p className="mt-1 text-xs text-slate-400">Format: +212 6 XX XX XX XX</p>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">CIN</label>
              <input
                type="text"
                value={formData.cin}
                onChange={(e) => setFormData({ ...formData, cin: e.target.value })}
                className="w-full rounded-2xl border border-pink-100 px-4 py-2 outline-none focus:border-[#ec008c] focus:ring-1 focus:ring-[#ec008c]"
                placeholder="BE123456"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Ville</label>
              <select
                value={formData.ville}
                onChange={(e) => setFormData({ ...formData, ville: e.target.value })}
                className="w-full rounded-2xl border border-pink-100 px-4 py-2 outline-none focus:border-[#ec008c] focus:ring-1 focus:ring-[#ec008c]"
              >
                {villesMaroc.map((ville) => (
                  <option key={ville} value={ville}>{ville}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Département</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full rounded-2xl border border-pink-100 px-4 py-2 outline-none focus:border-[#ec008c] focus:ring-1 focus:ring-[#ec008c]"
              >
                {departments.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Spécialité</label>
              <input
                type="text"
                value={formData.specialty}
                onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                className="w-full rounded-2xl border border-pink-100 px-4 py-2 outline-none focus:border-[#ec008c] focus:ring-1 focus:ring-[#ec008c]"
                placeholder="Médecine Familiale"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Date d'embauche</label>
              <input
                type="date"
                required
                value={formData.hireDate}
                onChange={(e) => setFormData({ ...formData, hireDate: e.target.value })}
                className="w-full rounded-2xl border border-pink-100 px-4 py-2 outline-none focus:border-[#ec008c] focus:ring-1 focus:ring-[#ec008c]"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Statut</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full rounded-2xl border border-pink-100 px-4 py-2 outline-none focus:border-[#ec008c] focus:ring-1 focus:ring-[#ec008c]"
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Shift préféré</label>
              <select
                value={formData.shift}
                onChange={(e) => setFormData({ ...formData, shift: e.target.value })}
                className="w-full rounded-2xl border border-pink-100 px-4 py-2 outline-none focus:border-[#ec008c] focus:ring-1 focus:ring-[#ec008c]"
              >
                <option value="Matin">Matin (7h - 15h)</option>
                <option value="Après-midi">Après-midi (15h - 23h)</option>
                <option value="Nuit">Nuit (23h - 7h)</option>
                <option value="—">Flexible</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-2xl border border-pink-100 px-4 py-3 font-bold text-slate-600 transition hover:bg-pink-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex-1 rounded-2xl bg-[#ec008c] px-4 py-3 font-bold text-white shadow-lg shadow-pink-200 transition hover:bg-pink-600"
            >
              {isEditing ? "Mettre à jour" : "Ajouter"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteConfirmModal({ isOpen, onClose, onConfirm, employeeName }: any) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100">
            <Trash2 className="h-6 w-6 text-red-600" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-950">Confirmer la suppression</h2>
        </div>
        <p className="text-slate-600 mb-6">
          Êtes-vous sûr de vouloir supprimer <span className="font-bold">{employeeName}</span> ? Cette action est irréversible.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-2xl border border-pink-100 px-4 py-3 font-bold text-slate-600 transition hover:bg-pink-50"
          >
            Annuler
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 rounded-2xl bg-red-600 px-4 py-3 font-bold text-white transition hover:bg-red-700"
          >
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedRole, setSelectedRole] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Filter employees
  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.ville?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = selectedDepartment === "all" || emp.department === selectedDepartment;
    const matchesStatus = selectedStatus === "all" || emp.status === selectedStatus;
    const matchesRole = selectedRole === "all" || emp.role === selectedRole;
    return matchesSearch && matchesDepartment && matchesStatus && matchesRole;
  });

  const stats = {
    total: employees.length,
    medecins: employees.filter(e => e.role === "Médecin Généraliste").length,
    infirmiers: employees.filter(e => e.role === "Infirmier" || e.role === "Infirmière").length,
    active: employees.filter(e => e.status === "Actif").length,
    onLeave: employees.filter(e => e.status === "En congé").length,
  };

  const handleAddEmployee = () => {
    setSelectedEmployee(null);
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const handleEditEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDeleteEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsDeleteModalOpen(true);
  };

  const handleSaveEmployee = (employeeData: Employee) => {
    const hours = employeeData.status === "Actif" ? "38h" : "0h";
    if (isEditing) {
      setEmployees(employees.map(emp => emp.id === employeeData.id ? { ...employeeData, hours } : emp));
    } else {
      setEmployees([...employees, { ...employeeData, id: Date.now().toString(), hours }]);
    }
    setIsModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (selectedEmployee) {
      setEmployees(employees.filter(emp => emp.id !== selectedEmployee.id));
      setIsDeleteModalOpen(false);
      setSelectedEmployee(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Actif": return "bg-emerald-50 text-emerald-700";
      case "Inactif": return "bg-red-50 text-red-700";
      case "En congé": return "bg-amber-50 text-amber-700";
      default: return "bg-slate-50 text-slate-700";
    }
  };

  const getShiftColor = (shift: string) => {
    switch (shift) {
      case "Matin": return "bg-emerald-50 text-emerald-700";
      case "Après-midi": return "bg-pink-50 text-pink-700";
      case "Nuit": return "bg-indigo-50 text-indigo-700";
      default: return "bg-slate-50 text-slate-500";
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "Médecin Généraliste":
        return <Stethoscope className="h-4 w-4" />;
      case "Infirmier":
      case "Infirmière":
        return <Syringe className="h-4 w-4" />;
      default:
        return <Users className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <div className="flex min-h-screen">
        <Sidebar activePage="Employés" />

        <main className="flex-1 p-4 md:p-6 lg:p-8">
          {/* Header */}
          <header className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="mb-3 inline-flex rounded-full bg-pink-100 px-4 py-2 text-xs font-extrabold text-[#ec008c]">
                Équipe Médicale Maroc
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">
                Gestion des <span className="text-[#ec008c]">employés</span>
              </h2>
              <p className="mt-2 text-sm font-semibold text-slate-500">
                Gérez les médecins généralistes et infirmiers de votre établissement au Maroc.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex h-12 min-w-0 items-center gap-3 rounded-2xl border border-pink-100 bg-white px-4 shadow-sm sm:w-96">
                <Search className="h-5 w-5 shrink-0 text-slate-400" />
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                  placeholder="Rechercher par nom, rôle, ville..."
                />
              </div>

              <button className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-pink-100 bg-white text-slate-600 shadow-sm transition hover:text-[#ec008c]">
                <Bell className="h-5 w-5" />
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#ec008c] text-xs font-bold text-white">
                  3
                </span>
              </button>

              <button
                onClick={handleAddEmployee}
                className="flex h-12 items-center gap-2 rounded-2xl bg-[#ec008c] px-5 text-sm font-extrabold text-white shadow-lg shadow-pink-200 transition hover:bg-pink-600"
              >
                <Plus className="h-4 w-4" />
                Nouvel employé
              </button>
            </div>
          </header>

          {/* Stats Cards */}
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
            <StatCard
              title="Total employés"
              value={stats.total}
              subtitle="Effectif total"
              icon={Users}
              accent="text-[#ec008c]"
              bg="bg-pink-50"
            />
            <StatCard
              title="Médecins"
              value={stats.medecins}
              subtitle="Généralistes"
              icon={Stethoscope}
              accent="text-blue-600"
              bg="bg-blue-50"
            />
            <StatCard
              title="Infirmiers"
              value={stats.infirmiers}
              subtitle="Personnel soignant"
              icon={Syringe}
              accent="text-green-600"
              bg="bg-green-50"
            />
            <StatCard
              title="Présents"
              value={stats.active}
              subtitle="Actifs cette semaine"
              icon={UserCheck}
              accent="text-emerald-600"
              bg="bg-emerald-50"
            />
            <StatCard
              title="En congé"
              value={stats.onLeave}
              subtitle="Absences temporaires"
              icon={UserX}
              accent="text-amber-600"
              bg="bg-amber-50"
            />
          </section>

          {/* Filters */}
          <section className="mt-6 flex flex-wrap gap-3">
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="rounded-2xl border border-pink-100 bg-white px-4 py-2 text-sm font-semibold text-slate-600 outline-none focus:border-[#ec008c]"
            >
              <option value="all">Tous les rôles</option>
              {roles.map(role => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>

            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="rounded-2xl border border-pink-100 bg-white px-4 py-2 text-sm font-semibold text-slate-600 outline-none focus:border-[#ec008c]"
            >
              <option value="all">Tous les départements</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="rounded-2xl border border-pink-100 bg-white px-4 py-2 text-sm font-semibold text-slate-600 outline-none focus:border-[#ec008c]"
            >
              <option value="all">Tous les statuts</option>
              {statuses.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>

            <button className="flex items-center gap-2 rounded-2xl border border-pink-100 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-pink-50">
              <Filter className="h-4 w-4" />
              Plus de filtres
            </button>

            <button className="flex items-center gap-2 rounded-2xl border border-pink-100 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-pink-50">
              <Download className="h-4 w-4" />
              Exporter
            </button>
          </section>

          {/* Employees Table */}
          <section className="mt-6">
            <div className="rounded-3xl border border-pink-100 bg-white shadow-sm shadow-pink-50">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-pink-50/70 text-slate-500">
                    <tr>
                      <th className="px-5 py-4 text-left font-extrabold">Employé</th>
                      <th className="px-5 py-4 text-left font-extrabold">Contact</th>
                      <th className="px-5 py-4 text-left font-extrabold">Ville</th>
                      <th className="px-5 py-4 text-left font-extrabold">Département</th>
                      <th className="px-5 py-4 text-center font-extrabold">Shift</th>
                      <th className="px-5 py-4 text-center font-extrabold">Statut</th>
                      <th className="px-5 py-4 text-center font-extrabold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-pink-50">
                    {filteredEmployees.map((employee) => (
                      <tr key={employee.id} className="hover:bg-pink-50/40 transition">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar initials={employee.initials} />
                            <div>
                              <div className="flex items-center gap-2">
                                {getRoleIcon(employee.role)}
                                <p className="font-extrabold text-slate-950">{employee.name}</p>
                              </div>
                              <p className="text-xs font-semibold text-slate-500">{employee.role}</p>
                              {employee.specialty && (
                                <p className="text-xs text-slate-400">{employee.specialty}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div>
                            <p className="text-sm text-slate-600">{employee.email}</p>
                            <p className="text-xs text-slate-400">{employee.phone}</p>
                            {employee.cin && (
                              <p className="text-xs text-slate-400">CIN: {employee.cin}</p>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className="text-sm font-semibold text-slate-700">{employee.ville || "—"}</span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="text-sm font-semibold text-slate-700">{employee.department}</span>
                          <p className="text-xs text-slate-400">Depuis {new Date(employee.hireDate).getFullYear()}</p>
                        </td>
                        <td className="px-5 py-4 text-center">
                          <span className={`inline-block rounded-full px-3 py-1 text-xs font-extrabold ${getShiftColor(employee.shift || "—")}`}>
                            {employee.shift || "—"}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-center">
                          <span className={`inline-block rounded-full px-3 py-1 text-xs font-extrabold ${getStatusColor(employee.status)}`}>
                            {employee.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleEditEmployee(employee)}
                              className="rounded-xl p-2 text-slate-400 transition hover:bg-pink-50 hover:text-[#ec008c]"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteEmployee(employee)}
                              className="rounded-xl p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                            <button className="rounded-xl p-2 text-slate-400 transition hover:bg-pink-50 hover:text-[#ec008c]">
                              <Eye className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredEmployees.length === 0 && (
                <div className="py-12 text-center">
                  <Users className="mx-auto h-12 w-12 text-slate-300" />
                  <p className="mt-4 text-slate-500">Aucun employé trouvé</p>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>

      {/* Modals */}
      <EmployeeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveEmployee}
        employee={selectedEmployee}
        isEditing={isEditing}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        employeeName={selectedEmployee?.name}
      />
    </div>
  );
}