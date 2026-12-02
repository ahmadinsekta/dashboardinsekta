import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

// assets
import {
  FiPlus,
  FiSearch,
  FiFilter,
  FiInfo,
  FiTrash2,
  FiCheckCircle,
  FiSend,
  FiAlertTriangle,
  FiXCircle,
  FiX,
} from "react-icons/fi";

// components
import Breadcrumbs from "../../components/Breadcrumbs";
import Pagination from "../../components/Pagination";
import UserTable from "../../components/UserTable";
import UserModal from "../../components/UserModal";

// features
import userService from "../../services/userService";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [companyList, setCompanyList] = useState([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalUsers: 0 });
  const [unactivatedCount, setUnactivatedCount] = useState(0);
  const [filters, setFilters] = useState({ search: "", role: "", status: "", limit: 5, page: 1 });
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal Controls
  // 'create' | 'edit' | 'confirm-create' | 'confirm-update' | 'confirm-delete' | 'confirm-reinvite' | 'confirm-reinvite-bulk' | 'confirm-reinvite-all'
  const [modalType, setModalType] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState(null); // Data sementara dari modal
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reinviteNotice, setReinviteNotice] = useState(null); // { type: 'success' | 'warning' | 'error', title, message, failed? }

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await userService.getUsers(filters);
      setUsers(res.users);
      setPagination(res.pagination);
      setUnactivatedCount(res.summary?.unactivatedCount || 0);
    } catch {
      toast.error("Gagal load data");
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  const fetchCompanies = async () => {
    try {
      const data = await userService.getCompanies();
      setCompanyList(data);
    } catch {
      console.error("Gagal load perusahaan");
    }
  };

  useEffect(() => {
    setSelectedUserIds([]);
    const timer = setTimeout(() => fetchData(), 500);
    return () => clearTimeout(timer);
  }, [fetchData]);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleToggleSelect = (userId) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleToggleSelectAll = (eligiblePageIds) => {
    const allSelected =
      eligiblePageIds.length > 0 && eligiblePageIds.every((id) => selectedUserIds.includes(id));

    if (allSelected) {
      setSelectedUserIds((prev) => prev.filter((id) => !eligiblePageIds.includes(id)));
    } else {
      setSelectedUserIds((prev) => Array.from(new Set([...prev, ...eligiblePageIds])));
    }
  };

  const handleFormSubmit = (data) => {
    setFormData(data);
    setModalType(modalType === "create" ? "confirm-create" : "confirm-update");
  };

  const executeSave = async () => {
    setIsSubmitting(true);
    try {
      if (modalType === "confirm-create") {
        await userService.createUser(formData);
        toast.success("User berhasil dibuat!");
      } else {
        await userService.updateUser(selectedUser._id, formData);
        toast.success("User berhasil diupdate!");
      }
      setModalType(null);
      fetchData();
      fetchCompanies(); // Refresh list perusahaan
    } catch (error) {
      toast.error(error.response?.data?.message || "Gagal menyimpan");
      // Kembali ke form jika gagal
      setModalType(modalType === "confirm-create" ? "create" : "edit");
    } finally {
      setIsSubmitting(false);
    }
  };

  const executeDelete = async () => {
    setIsSubmitting(true);
    try {
      await userService.deleteUser(selectedUser._id);
      toast.success("User dihapus");
      setModalType(null);
      setSelectedUserIds((prev) => prev.filter((id) => id !== selectedUser._id));
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Gagal hapus");
    } finally {
      setIsSubmitting(false);
    }
  };

  const executeReinvite = async () => {
    setIsSubmitting(true);
    setReinviteNotice(null);
    try {
      if (modalType === "confirm-reinvite") {
        const res = await userService.reinviteUser(selectedUser._id);
        if (!res || typeof res !== "object" || !res.userId) {
          throw new Error("Respons server tidak valid. Pastikan backend sudah berjalan/terdeploy.");
        }
        const msg = res.message || `Undangan ulang berhasil dikirim ke ${selectedUser.email}`;
        toast.success(msg, { duration: 5000 });
        setReinviteNotice({
          type: "success",
          title: "Undangan Ulang Terkirim",
          message: msg,
        });
      } else {
        const payload =
          modalType === "confirm-reinvite-all"
            ? { allPending: true }
            : { userIds: selectedUserIds };
        const res = await userService.reinviteBulkUsers(payload);
        if (!res || typeof res !== "object" || res.successCount === undefined) {
          throw new Error("Respons server tidak valid. Pastikan backend sudah berjalan/terdeploy.");
        }
        if (res.failedCount > 0) {
          toast(res.message, { icon: "⚠️", duration: 6000 });
          setReinviteNotice({
            type: "warning",
            title: "Sebagian Undangan Gagal Dikirim",
            message: res.message,
            failed: res.failed || [],
          });
        } else {
          toast.success(res.message, { duration: 5000 });
          setReinviteNotice({
            type: "success",
            title: "Undangan Ulang Terkirim",
            message: res.message,
          });
        }
        setSelectedUserIds([]);
      }
      setModalType(null);
      fetchData();
    } catch (error) {
      const errMsg =
        error.response?.data?.message || error.message || "Gagal mengirim undangan ulang";
      toast.error(errMsg, { duration: 6000 });
      setReinviteNotice({
        type: "error",
        title: "Gagal Mengirim Undangan Ulang",
        message: errMsg,
      });
      setModalType(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmConfig = {
    "confirm-delete": {
      icon: <FiTrash2 size={32} />,
      iconBg: "bg-red-100 text-red-500",
      title: "Hapus User?",
      description: `Yakin hapus ${selectedUser?.name}?`,
      btnClass: "bg-red-500 hover:bg-red-600",
      onConfirm: executeDelete,
    },
    "confirm-reinvite": {
      icon: <FiSend size={30} />,
      iconBg: "bg-orange-100 text-orange-600",
      title: "Invite Ulang User?",
      description: `Password sementara baru akan dibuat dan dikirim ulang ke email ${selectedUser?.email}.${
        selectedUser?.lastReinvitedAt
          ? ` (Invite ulang terakhir: ${new Date(selectedUser.lastReinvitedAt).toLocaleString(
              "id-ID",
              {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              }
            )})`
          : ""
      }`,
      btnClass: "bg-orange-500 hover:bg-orange-600",
      onConfirm: executeReinvite,
    },
    "confirm-reinvite-bulk": {
      icon: <FiSend size={30} />,
      iconBg: "bg-orange-100 text-orange-600",
      title: "Invite Ulang User Terpilih?",
      description: `Password sementara baru akan dibuat dan dikirim ulang ke ${selectedUserIds.length} user yang dipilih.`,
      btnClass: "bg-orange-500 hover:bg-orange-600",
      onConfirm: executeReinvite,
    },
    "confirm-reinvite-all": {
      icon: <FiSend size={30} />,
      iconBg: "bg-orange-100 text-orange-600",
      title: "Invite Ulang Semua User?",
      description: `Kirim ulang email undangan dengan password sementara baru ke seluruh ${unactivatedCount} user yang belum aktivasi.`,
      btnClass: "bg-orange-500 hover:bg-orange-600",
      onConfirm: executeReinvite,
    },
    "confirm-create": {
      icon: <FiCheckCircle size={32} />,
      iconBg: "bg-blue-100 text-blue-800",
      title: "Konfirmasi Simpan?",
      description: "Pastikan data sudah benar.",
      btnClass: "bg-blue-800 hover:bg-blue-900",
      onConfirm: executeSave,
      backModal: "create",
    },
    "confirm-update": {
      icon: <FiCheckCircle size={32} />,
      iconBg: "bg-blue-100 text-blue-800",
      title: "Konfirmasi Simpan?",
      description: "Pastikan data sudah benar.",
      btnClass: "bg-blue-800 hover:bg-blue-900",
      onConfirm: executeSave,
      backModal: "edit",
    },
  };

  const activeConfirm = confirmConfig[modalType];

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <Breadcrumbs />

      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">User Management</h1>
          <p className="text-gray-500 text-sm mt-1">
            Kelola akses pengguna, role, dan status akun.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {selectedUserIds.length > 0 && (
            <button
              onClick={() => setModalType("confirm-reinvite-bulk")}
              className="btn bg-orange-500 hover:bg-orange-600 text-white border-none shadow-md gap-2"
            >
              <FiSend /> Invite Ulang ({selectedUserIds.length})
            </button>
          )}
          {unactivatedCount > 0 && (
            <button
              onClick={() => setModalType("confirm-reinvite-all")}
              className="btn btn-outline border-orange-400 text-orange-600 hover:bg-orange-500 hover:text-white hover:border-orange-500 gap-2"
            >
              <FiSend /> Invite Ulang Semua ({unactivatedCount})
            </button>
          )}
          <button
            onClick={() => {
              setSelectedUser(null);
              setFormData(null);
              setModalType("create");
            }}
            className="btn bg-[#093050] hover:bg-blue-900 text-white shadow-lg gap-2"
          >
            <FiPlus /> Tambah User
          </button>
        </div>
      </div>

      {/* NOTIFIKASI HASIL INVITE ULANG */}
      {reinviteNotice && (
        <div
          className={`rounded-xl border p-4 flex items-start justify-between gap-3 shadow-sm ${
            reinviteNotice.type === "success"
              ? "bg-green-50 border-green-200 text-green-800"
              : reinviteNotice.type === "warning"
              ? "bg-amber-50 border-amber-200 text-amber-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 shrink-0">
              {reinviteNotice.type === "success" ? (
                <FiCheckCircle size={20} />
              ) : reinviteNotice.type === "warning" ? (
                <FiAlertTriangle size={20} />
              ) : (
                <FiXCircle size={20} />
              )}
            </div>
            <div className="text-sm">
              <div className="font-bold">{reinviteNotice.title}</div>
              <div className="mt-0.5">{reinviteNotice.message}</div>
              {reinviteNotice.failed?.length > 0 && (
                <ul className="mt-2 list-disc list-inside text-xs space-y-0.5">
                  {reinviteNotice.failed.map((item) => (
                    <li key={item._id || item.email}>
                      {item.email}: {item.reason}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setReinviteNotice(null)}
            className="btn btn-xs btn-ghost btn-circle"
            aria-label="Tutup notifikasi"
          >
            <FiX size={16} />
          </button>
        </div>
      )}

      {/* FILTERS */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-72 group">
          <FiSearch className="absolute left-3 top-3.5 text-gray-400 z-10" />
          <input
            type="text"
            placeholder="Cari nama / email..."
            className="input input-bordered w-full pl-10 h-10 text-sm"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
          />
        </div>
        <div className="flex flex-wrap gap-3 w-full md:w-auto items-center">
          <div className="flex items-center gap-2">
            <FiFilter className="text-gray-400" />
            <select
              className="select select-bordered select-sm w-32 text-xs"
              value={filters.role}
              onChange={(e) => setFilters({ ...filters, role: e.target.value, page: 1 })}
            >
              <option value="">Semua Role</option>
              <option value="admin">Admin</option>
              <option value="client">Client</option>
            </select>
          </div>
          <select
            className="select select-bordered select-sm w-36 text-xs"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
          >
            <option value="">Semua Status</option>
            <option value="new">Belum Aktivasi</option>
            <option value="active">Aktif</option>
            <option value="suspended">Suspended</option>
          </select>
          <select
            className="select select-bordered select-sm w-24 text-xs"
            value={filters.limit}
            onChange={(e) => setFilters({ ...filters, limit: e.target.value, page: 1 })}
          >
            <option value="5">5 Baris</option>
            <option value="10">10 Baris</option>
            <option value="25">25 Baris</option>
          </select>
        </div>
      </div>

      <div className="text-xs text-gray-500 px-1 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <FiInfo /> Total: <b>{pagination.totalUsers}</b> user.
        </div>
        {unactivatedCount > 0 && (
          <button
            type="button"
            onClick={() =>
              setFilters((prev) => ({
                ...prev,
                status: prev.status === "new" ? "" : "new",
                page: 1,
              }))
            }
            className="text-orange-600 hover:text-orange-700 font-medium underline underline-offset-2 cursor-pointer"
          >
            {filters.status === "new"
              ? "Tampilkan semua status"
              : `${unactivatedCount} user belum aktivasi (klik untuk filter)`}
          </button>
        )}
      </div>

      {/* TABEL USER */}
      {isLoading ? (
        <div className="h-64 flex justify-center items-center">
          <span className="loading loading-spinner text-blue-800"></span>
        </div>
      ) : (
        <UserTable
          users={users}
          pagination={pagination}
          filters={filters}
          selectedIds={selectedUserIds}
          onToggleSelect={handleToggleSelect}
          onToggleSelectAll={handleToggleSelectAll}
          onReinvite={(user) => {
            setSelectedUser(user);
            setModalType("confirm-reinvite");
          }}
          onEdit={(user) => {
            setSelectedUser(user);
            setFormData(user);
            setModalType("edit");
          }}
          onDelete={(user) => {
            setSelectedUser(user);
            setModalType("confirm-delete");
          }}
        />
      )}

      <div className="p-4 border-t border-gray-200">
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          onPageChange={(p) => setFilters({ ...filters, page: p })}
        />
      </div>

      {/* MODAL FORM*/}
      <UserModal
        type={modalType === "create" ? "create" : "edit"}
        isOpen={modalType === "create" || modalType === "edit"}
        onClose={() => setModalType(null)}
        onSubmit={handleFormSubmit}
        initialData={formData}
        companyList={companyList}
      />

      {/* MODAL KONFIRMASI */}
      {activeConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${activeConfirm.iconBg}`}
            >
              {activeConfirm.icon}
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">{activeConfirm.title}</h3>
            <p className="text-gray-500 text-sm mb-6">{activeConfirm.description}</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setModalType(activeConfirm.backModal || null)}
                className="btn btn-ghost flex-1"
                disabled={isSubmitting}
              >
                Batal
              </button>
              <button
                onClick={activeConfirm.onConfirm}
                className={`btn flex-1 text-white border-none ${activeConfirm.btnClass}`}
                disabled={isSubmitting}
              >
                {isSubmitting ? <span className="loading loading-spinner"></span> : "Ya, Lanjutkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
