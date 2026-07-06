"use client";

import Sidebar from "@/compenents/Sidebar/page";
import { ApiError, apiFetch } from "@/lib/api";
import { AlertTriangle, RefreshCw, Search, Trash2, UserCheck, UserPlus, Users, X } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";

type Employee = {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  role: string | null;
  department: string | null;
  status: "ACTIVE" | "INACTIVE";
  initials: string;
  weeklyHours: number;
};

type EmployeesResponse = {
  summary: {
    total: number;
    active: number;
    inactive: number;
    departments: number;
  };
  employees: Employee[];
};

type EmployeeStatusAction = "ACTIVATE" | "DEACTIVATE";

export default function EmployeesPage() {
  const [data, setData] = useState<EmployeesResponse | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [updatingEmployeeId, setUpdatingEmployeeId] = useState<string | null>(null);
  const [statusConfirm, setStatusConfirm] = useState<{
    employee: Employee;
    action: EmployeeStatusAction;
  } | null>(null);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
    staffRole: "Infirmière",
    department: "Infirmerie",
    weeklyHours: 40,
  });

  const load = async () => {
    setError("");
    setIsLoading(true);
    try {
      const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
      setData(await apiFetch<EmployeesResponse>(`/admin/employees${query}`));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de charger les employés");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 250);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const employees = useMemo(() => data?.employees ?? [], [data]);

  const createEmployee = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setError("");

    try {
      await apiFetch<Employee>("/admin/employees", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          phone: form.phone || undefined,
        }),
      });
      setForm({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        phone: "",
        staffRole: "Infirmière",
        department: "Infirmerie",
        weeklyHours: 40,
      });
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de créer l'employé");
    } finally {
      setIsSaving(false);
    }
  };

  const deactivate = async (employee: Employee) => {
    setError("");
    setUpdatingEmployeeId(employee.id);
    try {
      await apiFetch<Employee>(`/admin/employees/${employee.id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de désactiver l'employé");
    } finally {
      setUpdatingEmployeeId(null);
    }
  };

  const activate = async (employee: Employee) => {
    setError("");
    setUpdatingEmployeeId(employee.id);
    try {
      await apiFetch<Employee>(`/admin/employees/${employee.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "ACTIVE" }),
      });
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de réactiver l'employé");
    } finally {
      setUpdatingEmployeeId(null);
    }
  };

  const confirmStatusChange = async () => {
    if (!statusConfirm) return;
    const { employee, action } = statusConfirm;
    setStatusConfirm(null);
    if (action === "DEACTIVATE") {
      await deactivate(employee);
      return;
    }
    await activate(employee);
  };

  return (
    <div className="h-screen overflow-hidden bg-white text-slate-950">
      <div className="flex h-screen overflow-hidden">
        <Sidebar activePage="Employés" />

        <main className="min-w-0 flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <header className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="mb-3 inline-flex rounded-full bg-pink-100 px-4 py-2 text-xs font-extrabold text-[#ec008c]">
                Ressources connectées
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">
                Gestion des <span className="text-[#ec008c]">employés</span>
              </h1>
              <p className="mt-2 text-sm font-semibold text-slate-500">
                Personnel médical enregistré dans PostgreSQL.
              </p>
            </div>

            <button onClick={() => void load()} className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-pink-100 bg-white px-4 text-sm font-extrabold text-slate-600 shadow-sm hover:bg-pink-50 hover:text-[#ec008c]">
              <RefreshCw className="h-4 w-4" />
              Actualiser
            </button>
          </header>

          {error && (
            <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <SummaryCard label="Total" value={data?.summary.total ?? 0} />
            <SummaryCard label="Actifs" value={data?.summary.active ?? 0} tone="emerald" />
            <SummaryCard label="Inactifs" value={data?.summary.inactive ?? 0} tone="slate" />
            <SummaryCard label="Départements" value={data?.summary.departments ?? 0} tone="fuchsia" />
          </section>

          <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
            <form onSubmit={createEmployee} className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50 xl:col-span-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-pink-50 text-[#ec008c]">
                  <UserPlus className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-extrabold text-slate-950">Ajouter un membre</h2>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3">
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="Prénom" value={form.firstName} onChange={(value) => setForm({ ...form, firstName: value })} required />
                  <Input placeholder="Nom" value={form.lastName} onChange={(value) => setForm({ ...form, lastName: value })} required />
                </div>
                <Input placeholder="Email" type="email" value={form.email} onChange={(value) => setForm({ ...form, email: value })} required />
                <Input placeholder="Mot de passe initial" type="password" value={form.password} onChange={(value) => setForm({ ...form, password: value })} required />
                <Input placeholder="Téléphone" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} />
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="Rôle" value={form.staffRole} onChange={(value) => setForm({ ...form, staffRole: value })} />
                  <Input placeholder="Département" value={form.department} onChange={(value) => setForm({ ...form, department: value })} />
                </div>
                <button disabled={isSaving} className="rounded-2xl bg-[#ec008c] px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-pink-200 disabled:cursor-not-allowed disabled:opacity-60">
                  {isSaving ? "Création..." : "Créer l'employé"}
                </button>
              </div>
            </form>

            <div className="rounded-3xl border border-pink-100 bg-white shadow-sm shadow-pink-50 xl:col-span-8">
              <div className="flex flex-col gap-4 border-b border-pink-50 p-5 md:flex-row md:items-center md:justify-between">
                <h2 className="text-lg font-extrabold text-slate-950">Annuaire médical</h2>
                <div className="flex h-12 min-w-0 items-center gap-3 rounded-2xl border border-pink-100 bg-white px-4 shadow-sm md:w-80">
                  <Search className="h-5 w-5 shrink-0 text-slate-400" />
                  <input value={search} onChange={(event) => setSearch(event.target.value)} className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400" placeholder="Rechercher..." />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-sm">
                  <thead className="bg-pink-50/70 text-slate-500">
                    <tr>
                      <th className="px-5 py-4 text-left font-extrabold">Employé</th>
                      <th className="px-5 py-4 text-left font-extrabold">Rôle</th>
                      <th className="px-5 py-4 text-left font-extrabold">Contact</th>
                      <th className="px-5 py-4 text-center font-extrabold">Statut</th>
                      <th className="px-5 py-4 text-right font-extrabold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-pink-50">
                    {isLoading ? (
                      <tr><td colSpan={5} className="px-5 py-10 text-center font-semibold text-slate-500">Chargement...</td></tr>
                    ) : employees.length === 0 ? (
                      <tr><td colSpan={5} className="px-5 py-10 text-center font-semibold text-slate-500">Aucun employé.</td></tr>
                    ) : employees.map((employee) => (
                      <tr key={employee.id} className="hover:bg-pink-50/30">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-fuchsia-600 text-sm font-bold text-white">{employee.initials}</div>
                            <div>
                              <p className="font-extrabold text-slate-950">{employee.name}</p>
                              <p className="text-xs font-semibold text-slate-400">{employee.department ?? "—"}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 font-semibold text-slate-600">{employee.role ?? "Membre"}</td>
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-700">{employee.email}</p>
                          <p className="text-xs font-semibold text-slate-400">{employee.phone ?? "—"}</p>
                        </td>
                        <td className="px-5 py-4 text-center">
                          <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${employee.status === "ACTIVE" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                            {employee.status === "ACTIVE" ? "Actif" : "Inactif"}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            disabled={updatingEmployeeId === employee.id}
                            onClick={() =>
                              setStatusConfirm({
                                employee,
                                action: employee.status === "ACTIVE" ? "DEACTIVATE" : "ACTIVATE",
                              })
                            }
                            className={`inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-xs font-extrabold transition disabled:cursor-wait disabled:opacity-60 ${
                              employee.status === "ACTIVE"
                                ? "text-slate-500 hover:bg-pink-50 hover:text-[#ec008c]"
                                : "text-emerald-600 hover:bg-emerald-50"
                            }`}
                          >
                            {employee.status === "ACTIVE" ? <Trash2 className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                            {updatingEmployeeId === employee.id
                              ? "Mise à jour..."
                              : employee.status === "ACTIVE"
                                ? "Désactiver"
                                : "Activer"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </main>
      </div>

      {statusConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-pink-100 bg-white p-5 shadow-2xl shadow-pink-200">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                    statusConfirm.action === "DEACTIVATE"
                      ? "bg-pink-50 text-[#ec008c]"
                      : "bg-emerald-50 text-emerald-600"
                  }`}
                >
                  {statusConfirm.action === "DEACTIVATE" ? (
                    <AlertTriangle className="h-6 w-6" />
                  ) : (
                    <UserCheck className="h-6 w-6" />
                  )}
                </div>
                <div>
                  <p className="inline-flex rounded-full bg-pink-100 px-3 py-1 text-xs font-extrabold text-[#ec008c]">
                    Confirmation
                  </p>
                  <h3 className="mt-3 text-xl font-extrabold text-slate-950">
                    {statusConfirm.action === "DEACTIVATE" ? "Désactiver ce compte ?" : "Réactiver ce compte ?"}
                  </h3>
                  <p className="mt-2 text-sm font-semibold leading-6 text-slate-500">
                    {statusConfirm.action === "DEACTIVATE"
                      ? `${statusConfirm.employee.name} ne pourra plus se connecter jusqu’à réactivation.`
                      : `${statusConfirm.employee.name} pourra de nouveau accéder à son espace.`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStatusConfirm(null)}
                className="rounded-2xl border border-pink-100 p-2 text-slate-500 transition hover:bg-pink-50 hover:text-[#ec008c]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 rounded-2xl bg-slate-50 px-4 py-3">
              <p className="text-sm font-extrabold text-slate-950">{statusConfirm.employee.name}</p>
              <p className="text-xs font-semibold text-slate-500">
                {statusConfirm.employee.role ?? "Membre"} • {statusConfirm.employee.email}
              </p>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setStatusConfirm(null)}
                className="rounded-2xl border border-pink-100 bg-white px-5 py-3 text-sm font-extrabold text-slate-600 transition hover:bg-pink-50 hover:text-[#ec008c]"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => void confirmStatusChange()}
                className={`rounded-2xl px-5 py-3 text-sm font-extrabold text-white shadow-lg transition ${
                  statusConfirm.action === "DEACTIVATE"
                    ? "bg-[#ec008c] shadow-pink-200 hover:bg-pink-600"
                    : "bg-emerald-600 shadow-emerald-100 hover:bg-emerald-700"
                }`}
              >
                {statusConfirm.action === "DEACTIVATE" ? "Oui, désactiver" : "Oui, activer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ label, value, tone = "pink" }: { label: string; value: number; tone?: "pink" | "emerald" | "slate" | "fuchsia" }) {
  const color = {
    pink: "text-[#ec008c] bg-pink-50",
    emerald: "text-emerald-600 bg-emerald-50",
    slate: "text-slate-500 bg-slate-100",
    fuchsia: "text-fuchsia-600 bg-fuchsia-50",
  }[tone];

  return (
    <div className="rounded-3xl border border-pink-100 bg-white p-5 shadow-sm shadow-pink-50">
      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${color}`}>
        <Users className="h-6 w-6" />
      </div>
      <p className="mt-4 text-sm font-semibold text-slate-500">{label}</p>
      <p className={`mt-1 text-3xl font-extrabold ${color.split(" ")[0]}`}>{value}</p>
    </div>
  );
}

function Input({ value, onChange, placeholder, type = "text", required = false }: { value: string; onChange: (value: string) => void; placeholder: string; type?: string; required?: boolean }) {
  return (
    <input
      type={type}
      value={value}
      required={required}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="w-full rounded-2xl border border-pink-100 px-4 py-3 text-sm font-semibold outline-none focus:border-[#ec008c]"
    />
  );
}
