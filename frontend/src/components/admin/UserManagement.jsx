import { useState, useEffect } from "react";
import { adminService } from "../../services";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [roleUpdateLoading, setRoleUpdateLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // ============================================================
  // FETCH USERS
  // ============================================================

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);

        const response = await adminService.getAllUsers();

        setUsers(response.data);
        setFilteredUsers(response.data);
        setError(null);
      } catch (err) {
        setError(err.message || "Failed to fetch users");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // ============================================================
  // SEARCH / FILTER
  // ============================================================

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredUsers(users);
      return;
    }

    const lowercasedSearch = searchTerm.toLowerCase();

    const filtered = users.filter((user) => {
      const fullName =
        `${user.firstName || ""} ${user.lastName || ""}`.toLowerCase();

      const email = (user.email || "").toLowerCase();

      const college = (user.college || "").toLowerCase();

      return (
        fullName.includes(lowercasedSearch) ||
        email.includes(lowercasedSearch) ||
        college.includes(lowercasedSearch)
      );
    });

    setFilteredUsers(filtered);
  }, [searchTerm, users]);

  // ============================================================
  // ROLE CHANGE
  // ============================================================

  const handleRoleChange = async (userId, newRole) => {
    try {
      setRoleUpdateLoading(true);
      setSelectedUser(userId);
      setError(null);

      const response = await adminService.updateUserRole(userId, newRole);

      if (!response?.success) {
        throw new Error(response?.message || "Failed to update user role");
      }

      const updatedRole = response.data.role;

      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user._id === userId ? { ...user, role: updatedRole } : user,
        ),
      );

      setSuccessMessage(`User role successfully updated to ${updatedRole}.`);

      setTimeout(() => {
        setSuccessMessage("");
      }, 3000);
    } catch (err) {
      console.error("ROLE UPDATE ERROR:", err);
      setError(err.message || "Failed to update user role");
    } finally {
      setRoleUpdateLoading(false);
      setSelectedUser(null);
    }
  };
  // ============================================================
  // STATISTICS
  // ============================================================

  const totalUsers = users.length;

  const adminCount = users.filter((user) => user.role === "admin").length;

  const organizerCount = users.filter(
    (user) => user.role === "organizer",
  ).length;

  const participantCount = users.filter(
    (user) => user.role === "participant",
  ).length;

  // ============================================================
  // ROLE BADGE
  // ============================================================

  const getRoleStyle = (role) => {
    switch (role) {
      case "admin":
        return {
          wrapper:
            "bg-purple-500/10 text-purple-600 border-purple-500/20 dark:bg-purple-400/10 dark:text-purple-300 dark:border-purple-400/20",
          dot: "bg-purple-500",
        };

      case "organizer":
        return {
          wrapper: "bg-secondary/10 text-secondary border-secondary/20",
          dot: "bg-secondary",
        };

      default:
        return {
          wrapper: "bg-success/10 text-success border-success/20",
          dot: "bg-success",
        };
    }
  };

  // ============================================================
  // USER INITIALS
  // ============================================================

  const getInitials = (user) => {
    const first = user.firstName?.charAt(0) || "";
    const last = user.lastName?.charAt(0) || "";

    return `${first}${last}`.toUpperCase() || "U";
  };

  return (
    <div className="w-full space-y-6">
      {/* ======================================================
          PAGE HEADER
      ====================================================== */}

      <section
        className="
          relative overflow-hidden
          rounded-[28px]
          border border-border
          bg-surface
          p-6
          shadow-sm
          transition-all duration-300
          sm:p-8
        "
      >
        {/* Decorative gradient */}
        <div
          className="
            pointer-events-none
            absolute -right-24 -top-24
            h-64 w-64
            rounded-full
            bg-primary/10
            blur-3xl
            dark:bg-primary/15
          "
        />

        <div
          className="
            pointer-events-none
            absolute -bottom-24 -left-24
            h-56 w-56
            rounded-full
            bg-accent/10
            blur-3xl
            dark:bg-accent/10
          "
        />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          {/* Title */}
          <div>
            <div className="mb-3 flex items-center gap-3">
              <div
                className="
                  flex h-12 w-12
                  items-center justify-center
                  rounded-2xl
                  bg-gradient-to-br
                  from-primary
                  to-secondary
                  text-white
                  shadow-lg
                  shadow-primary/20
                "
              >
                <svg
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"
                  />

                  <circle cx="9" cy="7" r="4" />

                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"
                  />
                </svg>
              </div>

              <div>
                <p
                  className="
                    text-xs
                    font-bold
                    uppercase
                    tracking-[0.2em]
                    text-primary
                  "
                >
                  Administration
                </p>

                <h1
                  className="
                    text-2xl
                    font-extrabold
                    tracking-tight
                    text-text
                    sm:text-3xl
                  "
                >
                  User Management
                </h1>
              </div>
            </div>

            <p className="max-w-2xl text-sm leading-6 text-text-muted">
              Manage registered users, review account roles, and control access
              across the NEXORA event management platform.
            </p>
          </div>

          {/* User count */}
          <div
            className="
              inline-flex
              items-center
              gap-3
              self-start
              rounded-2xl
              border border-border
              bg-background
              px-4 py-3
              lg:self-center
            "
          >
            <div
              className="
                flex h-10 w-10
                items-center justify-center
                rounded-xl
                bg-primary/10
                text-primary
              "
            >
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 20h5v-2a4 4 0 00-5-3.87"
                />

                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 20H4v-2a4 4 0 015-3.87"
                />

                <circle cx="9" cy="7" r="4" />

                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 3.13a4 4 0 010 7.75"
                />
              </svg>
            </div>

            <div>
              <p className="text-xs font-medium text-text-muted">Total Users</p>

              <p className="text-xl font-extrabold text-text">{totalUsers}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================
          STATISTICS
      ====================================================== */}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Total */}
        <div className="app-card group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
          <div
            className="
              absolute -right-8 -top-8
              h-24 w-24
              rounded-full
              bg-primary/10
              blur-2xl
            "
          />

          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-text-muted">
                Total Users
              </p>

              <p className="mt-2 text-3xl font-extrabold text-text">
                {totalUsers}
              </p>
            </div>

            <div
              className="
                flex h-12 w-12
                items-center justify-center
                rounded-2xl
                bg-primary/10
                text-primary
              "
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <circle cx="9" cy="7" r="4" />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 21a6 6 0 0112 0"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16 3.13a4 4 0 010 7.75"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Admin */}
        <div className="app-card group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
          <div
            className="
              absolute -right-8 -top-8
              h-24 w-24
              rounded-full
              bg-purple-500/10
              blur-2xl
            "
          />

          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-text-muted">
                Administrators
              </p>

              <p className="mt-2 text-3xl font-extrabold text-text">
                {adminCount}
              </p>
            </div>

            <div
              className="
                flex h-12 w-12
                items-center justify-center
                rounded-2xl
                bg-purple-500/10
                text-purple-600
                dark:text-purple-300
              "
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 15l-3.5 2 1-4-3-2.5 4-.25L12 6l1.5 4.25 4 .25-3 2.5 1 4z"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Organizers */}
        <div className="app-card group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
          <div
            className="
              absolute -right-8 -top-8
              h-24 w-24
              rounded-full
              bg-secondary/10
              blur-2xl
            "
          />

          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-text-muted">
                Organizers
              </p>

              <p className="mt-2 text-3xl font-extrabold text-text">
                {organizerCount}
              </p>
            </div>

            <div
              className="
                flex h-12 w-12
                items-center justify-center
                rounded-2xl
                bg-secondary/10
                text-secondary
              "
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"
                />

                <circle cx="9" cy="7" r="4" />

                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 8v6M22 11h-6"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Participants */}
        <div className="app-card group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
          <div
            className="
              absolute -right-8 -top-8
              h-24 w-24
              rounded-full
              bg-success/10
              blur-2xl
            "
          />

          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-text-muted">
                Participants
              </p>

              <p className="mt-2 text-3xl font-extrabold text-text">
                {participantCount}
              </p>
            </div>

            <div
              className="
                flex h-12 w-12
                items-center justify-center
                rounded-2xl
                bg-success/10
                text-success
              "
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <circle cx="12" cy="8" r="4" />

                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 21a8 8 0 0116 0"
                />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================
          MAIN MANAGEMENT CARD
      ====================================================== */}

      <section className="app-card overflow-hidden">
        {/* Toolbar */}
        <div
          className="
            flex flex-col
            gap-4
            border-b border-border
            p-5
            sm:p-6
            lg:flex-row
            lg:items-center
            lg:justify-between
          "
        >
          <div>
            <h2 className="text-lg font-bold text-text">Registered Users</h2>

            <p className="mt-1 text-sm text-text-muted">
              {filteredUsers.length}{" "}
              {filteredUsers.length === 1 ? "user" : "users"} displayed
            </p>
          </div>

          {/* Search */}
          <div className="relative w-full lg:max-w-md">
            <div
              className="
                pointer-events-none
                absolute
                inset-y-0
                left-0
                flex
                items-center
                pl-4
                text-text-muted
              "
            >
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="7" />

                <path strokeLinecap="round" d="m20 20-4-4" />
              </svg>
            </div>

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, email or college..."
              className="
                w-full
                rounded-2xl
                border border-border
                bg-background
                py-3
                pl-12
                pr-10
                text-sm
                font-medium
                text-text
                placeholder:text-text-muted
                outline-none
                transition-all duration-200
                focus:border-primary
                focus:ring-4
                focus:ring-primary/10
              "
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="
                  absolute
                  inset-y-0
                  right-0
                  flex
                  items-center
                  pr-4
                  text-text-muted
                  transition
                  hover:text-text
                "
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* ==================================================
            ALERTS
        ================================================== */}

        <div className="px-5 pt-5 sm:px-6">
          {successMessage && (
            <div
              className="
                mb-4
                flex items-center gap-3
                rounded-2xl
                border border-success/20
                bg-success/10
                px-4 py-3
                text-sm font-semibold
                text-success
                animate-[fadeIn_0.3s_ease-out]
              "
            >
              <div
                className="
                  flex h-8 w-8
                  shrink-0
                  items-center justify-center
                  rounded-xl
                  bg-success/15
                "
              >
                ✓
              </div>

              {successMessage}
            </div>
          )}

          {error && (
            <div
              className="
                mb-4
                flex items-center gap-3
                rounded-2xl
                border border-danger/20
                bg-danger/10
                px-4 py-3
                text-sm font-semibold
                text-danger
              "
            >
              <div
                className="
                  flex h-8 w-8
                  shrink-0
                  items-center justify-center
                  rounded-xl
                  bg-danger/15
                "
              >
                !
              </div>

              {error}
            </div>
          )}
        </div>

        {/* ==================================================
            LOADING
        ================================================== */}

        {loading ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center p-8">
            <div className="relative h-16 w-16">
              <div
                className="
                  absolute inset-0
                  rounded-full
                  border-4
                  border-primary/10
                "
              />

              <div
                className="
                  absolute inset-0
                  animate-spin
                  rounded-full
                  border-4
                  border-transparent
                  border-t-primary
                  border-r-secondary
                "
              />
            </div>

            <p className="mt-5 text-sm font-semibold text-text">
              Loading users...
            </p>

            <p className="mt-1 text-xs text-text-muted">
              Fetching account information
            </p>
          </div>
        ) : filteredUsers.length === 0 ? (
          /* ==================================================
             EMPTY STATE
          ================================================== */

          <div className="flex min-h-[320px] flex-col items-center justify-center p-8 text-center">
            <div
              className="
                flex h-20 w-20
                items-center justify-center
                rounded-3xl
                bg-primary/10
                text-primary
              "
            >
              <svg
                className="h-9 w-9"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="7" />

                <path strokeLinecap="round" d="m20 20-4-4" />
              </svg>
            </div>

            <h3 className="mt-5 text-lg font-bold text-text">No users found</h3>

            <p className="mt-2 max-w-md text-sm text-text-muted">
              No users match your current search criteria. Try searching with a
              different name, email, or college.
            </p>

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="
                  mt-5
                  rounded-xl
                  bg-gradient-to-r
                  from-primary
                  to-secondary
                  px-5 py-2.5
                  text-sm
                  font-bold
                  text-white
                  shadow-lg
                  shadow-primary/20
                  transition-all duration-300
                  hover:-translate-y-0.5
                  hover:shadow-xl
                "
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          /* ==================================================
             USER TABLE
          ================================================== */

          <div className="overflow-x-auto">
            <table className="min-w-[900px] w-full">
              {/* Table Header */}
              <thead>
                <tr
                  className="
                    border-b border-border
                    bg-background
                    text-left
                  "
                >
                  <th className="sticky top-0 px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-muted">
                    User
                  </th>

                  <th className="sticky top-0 px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-muted">
                    Email
                  </th>

                  <th className="sticky top-0 px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-muted">
                    College
                  </th>

                  <th className="sticky top-0 px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-muted">
                    Current Role
                  </th>

                  <th className="sticky top-0 px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-text-muted">
                    Manage
                  </th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-border">
                {filteredUsers.map((user) => {
                  const roleStyle = getRoleStyle(user.role);

                  const isUpdating =
                    roleUpdateLoading && selectedUser === user._id;

                  return (
                    <tr
                      key={user._id}
                      className="
                        group
                        transition-all duration-200
                        hover:bg-primary/[0.03]
                        dark:hover:bg-primary/[0.06]
                      "
                    >
                      {/* User */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div
                            className="
                              flex h-11 w-11
                              shrink-0
                              items-center justify-center
                              rounded-2xl
                              bg-gradient-to-br
                              from-primary
                              to-secondary
                              text-sm
                              font-extrabold
                              text-white
                              shadow-md
                              shadow-primary/20
                              transition-transform duration-300
                              group-hover:scale-105
                            "
                          >
                            {getInitials(user)}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-text">
                              {user.firstName} {user.lastName}
                            </p>

                            <p className="mt-0.5 text-xs text-text-muted">
                              User account
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <svg
                            className="h-4 w-4 shrink-0 text-text-muted"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            viewBox="0 0 24 24"
                          >
                            <rect x="3" y="5" width="18" height="14" rx="2" />

                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="m3 7 9 6 9-6"
                            />
                          </svg>

                          <span className="text-sm font-medium text-text-muted">
                            {user.email}
                          </span>
                        </div>
                      </td>

                      {/* College */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <svg
                            className="h-4 w-4 shrink-0 text-text-muted"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M3 21h18M5 21V8l7-4 7 4v13M9 21v-6h6v6"
                            />
                          </svg>

                          <span className="max-w-[220px] truncate text-sm font-medium text-text-muted">
                            {user.college || "Not specified"}
                          </span>
                        </div>
                      </td>

                      {/* Current Role */}
                      <td className="px-6 py-5">
                        <span
                          className={`
                            inline-flex
                            items-center
                            gap-2
                            rounded-full
                            border
                            px-3 py-1.5
                            text-xs
                            font-bold
                            uppercase
                            tracking-wide
                            ${roleStyle.wrapper}
                          `}
                        >
                          <span
                            className={`
                              h-2 w-2
                              rounded-full
                              ${roleStyle.dot}
                            `}
                          />

                          {user.role}
                        </span>
                      </td>

                      {/* Manage */}
                      <td className="px-6 py-5">
                        <div className="flex justify-center">
                          <div className="relative">
                            <select
                              value={user.role}
                              onChange={(e) =>
                                handleRoleChange(user._id, e.target.value)
                              }
                              disabled={roleUpdateLoading}
                              className="
                                min-w-[150px]
                                appearance-none
                                rounded-xl
                                border border-border
                                bg-background
                                px-4 py-2.5
                                pr-10
                                text-sm
                                font-semibold
                                text-text
                                outline-none
                                transition-all duration-200
                                hover:border-primary/50
                                focus:border-primary
                                focus:ring-4
                                focus:ring-primary/10
                                disabled:cursor-not-allowed
                                disabled:opacity-60
                              "
                            >
                              <option value="participant">Participant</option>

                              <option value="organizer">Organizer</option>

                              <option value="admin">Admin</option>
                            </select>

                            <div
                              className="
                                pointer-events-none
                                absolute
                                inset-y-0
                                right-3
                                flex
                                items-center
                                text-text-muted
                              "
                            >
                              {isUpdating ? (
                                <svg
                                  className="h-4 w-4 animate-spin text-primary"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                >
                                  <circle
                                    className="opacity-25"
                                    cx="12"
                                    cy="12"
                                    r="10"
                                    stroke="currentColor"
                                    strokeWidth="4"
                                  />

                                  <path
                                    className="opacity-75"
                                    fill="currentColor"
                                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                                  />
                                </svg>
                              ) : (
                                <svg
                                  className="h-4 w-4"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="m6 9 6 6 6-6"
                                  />
                                </svg>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* ==================================================
            TABLE FOOTER
        ================================================== */}

        {!loading && filteredUsers.length > 0 && (
          <div
            className="
              flex flex-col
              gap-2
              border-t border-border
              bg-background/50
              px-6 py-4
              text-xs
              text-text-muted
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <span>
              Showing{" "}
              <strong className="font-bold text-text">
                {filteredUsers.length}
              </strong>{" "}
              of <strong className="font-bold text-text">{users.length}</strong>{" "}
              users
            </span>

            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-success" />
              System synchronized
            </span>
          </div>
        )}
      </section>
    </div>
  );
};

export default UserManagement;
