import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BadgeIndianRupee,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FileClock,
  Handshake,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  XCircle,
} from "lucide-react";

import { eventService, visionService } from "../services";
import { useAuth } from "../context";

/* =========================================================
   HELPERS
========================================================= */

const unwrap = (response, fallback = []) => {
  if (response == null) return fallback;

  // Already-unwrapped service response
  if (
    Array.isArray(response) ||
    (typeof response === "object" &&
      !response?.data &&
      !response?.status &&
      !response?.config)
  ) {
    return response;
  }

  const data = response?.data;

  if (data?.data !== undefined) {
    return data.data;
  }

  if (data !== undefined) {
    return data;
  }

  return fallback;
};

const extractEvents = (response) => {
  const value = unwrap(response, []);

  if (Array.isArray(value)) {
    return value;
  }

  if (Array.isArray(value?.items)) {
    return value.items;
  }

  if (Array.isArray(value?.events)) {
    return value.events;
  }

  if (Array.isArray(value?.results)) {
    return value.results;
  }

  return [];
};

const getId = (value) => {
  if (!value) return "";

  if (typeof value === "string") {
    return value.trim();
  }

  if (typeof value === "object") {
    return String(
      value._id ||
        value.id ||
        value.value ||
        "",
    ).trim();
  }

  return "";
};

const isValidObjectId = (value) =>
  /^[a-f\d]{24}$/i.test(String(value || "").trim());

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  fallback;

/* =========================================================
   SMALL UI COMPONENTS
========================================================= */

const Card = ({ children, className = "" }) => (
  <section className={`nx-card p-5 ${className}`}>
    {children}
  </section>
);

const Field = ({ label, ...props }) => (
  <label className="block text-sm font-bold text-slate-700 dark:text-slate-200">
    <span className="mb-1.5 block text-xs uppercase tracking-wider text-slate-400">
      {label}
    </span>

    <input
      {...props}
      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-slate-900 dark:text-white dark:focus:ring-indigo-400/10"
    />
  </label>
);

const Select = ({ label, children, ...props }) => (
  <label className="block text-sm font-bold text-slate-700 dark:text-slate-200">
    <span className="mb-1.5 block text-xs uppercase tracking-wider text-slate-400">
      {label}
    </span>

    <select
      {...props}
      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-slate-900 dark:text-white"
    >
      {children}
    </select>
  </label>
);

const Empty = ({ text }) => (
  <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm font-bold text-slate-400 dark:border-white/10">
    {text}
  </div>
);

const Stat = ({ label, value }) => (
  <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
      {label}
    </p>

    <p className="mt-1 text-2xl font-black">
      {value}
    </p>
  </div>
);

/* =========================================================
   PAGE
========================================================= */

const AdminOperationsPage = () => {
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";
  const isOrganizer = user?.role === "organizer";

  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState("");

  const [approvalHistory, setApprovalHistory] = useState([]);
  const [teams, setTeams] = useState([]);
  const [sponsors, setSponsors] = useState([]);
  const [packages, setPackages] = useState([]);
  const [deals, setDeals] = useState([]);

  const [finance, setFinance] = useState({
    rows: [],
    totals: {},
    profit: 0,
  });

  const [colleges, setColleges] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [audit, setAudit] = useState({
    data: [],
    pagination: {},
  });

  const [tab, setTab] = useState("approvals");

  const [busy, setBusy] = useState(false);
  const [eventBusy, setEventBusy] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [approval, setApproval] = useState({
    status: "pending_approval",
    comment: "",
  });

  const [sponsorForm, setSponsorForm] = useState({
    name: "",
    contactName: "",
    email: "",
    phone: "",
    industry: "",
    status: "lead",
  });

  const [packageForm, setPackageForm] = useState({
    name: "",
    price: "",
    benefits: "",
    slots: 1,
  });

  const [dealForm, setDealForm] = useState({
    sponsorId: "",
    packageId: "",
    amount: "",
    status: "proposed",
  });

  const [financeForm, setFinanceForm] = useState({
    type: "expense",
    category: "",
    amount: "",
    description: "",
    vendor: "",
    eventId: "",
  });

  const [departmentForm, setDepartmentForm] = useState({
    collegeId: "",
    name: "",
    code: "",
  });

  /* =======================================================
     SELECTED EVENT
  ======================================================= */

  const selectedEventObj = useMemo(() => {
    if (!selectedEvent) return null;

    return (
      events.find(
        (event) =>
          getId(event) === String(selectedEvent),
      ) || null
    );
  }, [events, selectedEvent]);

  const selectedEventId = useMemo(
    () => getId(selectedEvent),
    [selectedEvent],
  );

  /* =======================================================
     NOTIFICATIONS
  ======================================================= */

  const notify = useCallback((text) => {
    setMessage(text);

    window.setTimeout(() => {
      setMessage("");
    }, 3500);
  }, []);

  /* =======================================================
     LOAD BASE DATA
  ======================================================= */

  const loadBase = useCallback(async () => {
    setBusy(true);
    setError("");

    try {
      const requests = [
        eventService.getAllEvents({
          page: 1,
          limit: 100,
        }),

        visionService.getSponsors(),

        visionService.getColleges(),

        visionService.getFinance({
          limit: 200,
        }),
      ];

      if (isAdmin) {
        requests.push(
          visionService.getAuditLogs({
            page: 1,
            limit: 30,
          }),
        );
      }

      const results = await Promise.all(requests);

      const eventRes = results[0];
      const sponsorRes = results[1];
      const collegeRes = results[2];
      const financeRes = results[3];
      const auditRes = results[4];

      const nextEvents = extractEvents(eventRes);

      setEvents(nextEvents);

      /*
       * IMPORTANT:
       * Never keep a selected ID that is not actually
       * present in the event list.
       */
      setSelectedEvent((current) => {
        const currentId = getId(current);

        if (
          currentId &&
          isValidObjectId(currentId) &&
          nextEvents.some(
            (event) =>
              getId(event) === currentId,
          )
        ) {
          return currentId;
        }

        const firstId = getId(nextEvents[0]);

        return isValidObjectId(firstId)
          ? firstId
          : "";
      });

      setSponsors(
        Array.isArray(unwrap(sponsorRes, []))
          ? unwrap(sponsorRes, [])
          : [],
      );

      setColleges(
        Array.isArray(unwrap(collegeRes, []))
          ? unwrap(collegeRes, [])
          : [],
      );

      const financeData = unwrap(
        financeRes,
        {
          rows: [],
          totals: {},
          profit: 0,
        },
      );

      setFinance({
        rows: Array.isArray(financeData?.rows)
          ? financeData.rows
          : [],
        totals:
          financeData?.totals || {},
        profit:
          Number(financeData?.profit || 0),
      });

      if (isAdmin) {
        const auditData = unwrap(
          auditRes,
          [],
        );

        setAudit({
          data: Array.isArray(auditData)
            ? auditData
            : Array.isArray(auditData?.items)
              ? auditData.items
              : [],
          pagination:
            auditRes?.data?.pagination ||
            {},
        });
      } else {
        setAudit({
          data: [],
          pagination: {},
        });
      }
    } catch (e) {
      setError(
        getErrorMessage(
          e,
          "Could not load operations data.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }, [isAdmin]);

  /* =======================================================
     LOAD EVENT-SPECIFIC DATA
  ======================================================= */

  const loadEventData = useCallback(
    async (eventId) => {
      if (!eventId) {
        setApprovalHistory([]);
        setTeams([]);
        setPackages([]);
        setDeals([]);
        return;
      }

      if (!isValidObjectId(eventId)) {
        console.warn(
          "[AdminOperations] Ignoring invalid event ID:",
          eventId,
        );

        setApprovalHistory([]);
        setTeams([]);
        setPackages([]);
        setDeals([]);

        setError(
          "Invalid event ID. Please select a valid event.",
        );

        return;
      }

      setEventBusy(true);

      try {
        /*
         * Approval history
         */
        const historyRes =
          await visionService.getEventApproval(
            eventId,
          );

        setApprovalHistory(
          Array.isArray(
            unwrap(historyRes, []),
          )
            ? unwrap(historyRes, [])
            : [],
        );

        /*
         * Teams
         *
         * DO NOT call the teams endpoint for an
         * individual event. This avoids unnecessary
         * 400/403 responses.
         */
        if (selectedEventObj?.teamEvent) {
          try {
            const teamsRes =
              await visionService.getTeams(
                eventId,
              );

            const teamData =
              unwrap(teamsRes, []);

            setTeams(
              Array.isArray(teamData)
                ? teamData
                : [],
            );
          } catch (teamError) {
            console.error(
              "[AdminOperations] Teams load failed:",
              teamError,
            );

            setTeams([]);

            /*
             * Don't destroy the whole page because
             * the teams endpoint failed.
             */
            if (
              teamError?.response?.status !==
                403 &&
              teamError?.response?.status !==
                404
            ) {
              setError(
                getErrorMessage(
                  teamError,
                  "Could not load teams.",
                ),
              );
            }
          }
        } else {
          setTeams([]);
        }

        /*
         * Sponsorship packages
         */
        try {
          const packagesRes =
            await visionService.getSponsorshipPackages(
              eventId,
            );

          const packageData =
            unwrap(packagesRes, []);

          setPackages(
            Array.isArray(packageData)
              ? packageData
              : [],
          );
        } catch (packageError) {
          console.error(
            "[AdminOperations] Packages load failed:",
            packageError,
          );

          setPackages([]);
        }

        /*
         * Sponsorship deals
         */
        try {
          const dealsRes =
            await visionService.getSponsorshipDeals(
              eventId,
            );

          const dealData =
            unwrap(dealsRes, []);

          setDeals(
            Array.isArray(dealData)
              ? dealData
              : [],
          );
        } catch (dealError) {
          console.error(
            "[AdminOperations] Deals load failed:",
            dealError,
          );

          setDeals([]);
        }
      } catch (e) {
        setError(
          getErrorMessage(
            e,
            "Could not load event operations.",
          ),
        );
      } finally {
        setEventBusy(false);
      }
    },
    [selectedEventObj],
  );

  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  useEffect(() => {
    loadBase();
  }, [loadBase]);

  /* =======================================================
     EVENT DATA
  ======================================================= */

  useEffect(() => {
    if (
      selectedEventId &&
      isValidObjectId(selectedEventId)
    ) {
      loadEventData(selectedEventId);
    }
  }, [
    selectedEventId,
    loadEventData,
  ]);

  /* =======================================================
     DEPARTMENTS
  ======================================================= */

  useEffect(() => {
    const collegeId = getId(
      departmentForm.collegeId,
    );

    if (
      !collegeId ||
      !isValidObjectId(collegeId)
    ) {
      setDepartments([]);
      return;
    }

    let cancelled = false;

    const loadDepartments = async () => {
      try {
        const response =
          await visionService.getDepartments(
            collegeId,
          );

        if (cancelled) return;

        const data = unwrap(
          response,
          [],
        );

        setDepartments(
          Array.isArray(data)
            ? data
            : [],
        );
      } catch (e) {
        if (!cancelled) {
          console.error(
            "[AdminOperations] Department load failed:",
            e,
          );

          setDepartments([]);
        }
      }
    };

    loadDepartments();

    return () => {
      cancelled = true;
    };
  }, [departmentForm.collegeId]);

  /* =======================================================
     ACTION RUNNER
  ======================================================= */

  const run = async (
    fn,
    successMessage,
  ) => {
    setBusy(true);
    setError("");

    try {
      await fn();

      notify(successMessage);

      await loadBase();

      /*
       * Reload selected event data only if the
       * selected event still exists and is valid.
       */
      if (
        selectedEventId &&
        isValidObjectId(selectedEventId)
      ) {
        await loadEventData(
          selectedEventId,
        );
      }
    } catch (e) {
      console.error(
        "[AdminOperations] Action failed:",
        e,
      );

      setError(
        getErrorMessage(
          e,
          "Action failed.",
        ),
      );
    } finally {
      setBusy(false);
    }
  };

  /* =======================================================
     APPROVAL
  ======================================================= */

  const submitApproval = () => {
    if (
      !selectedEventId ||
      !isValidObjectId(selectedEventId)
    ) {
      setError(
        "Please select a valid event.",
      );
      return;
    }

    run(
      () =>
        visionService.updateEventApproval(
          selectedEventId,
          approval,
        ),
      "Event workflow updated.",
    );
  };

  /* =======================================================
     SPONSOR
  ======================================================= */

  const submitSponsor = () => {
    const name =
      sponsorForm.name.trim();

    if (!name) {
      setError(
        "Sponsor company name is required.",
      );
      return;
    }

    run(
      async () => {
        await visionService.addSponsor({
          ...sponsorForm,
          name,
        });

        setSponsorForm({
          name: "",
          contactName: "",
          email: "",
          phone: "",
          industry: "",
          status: "lead",
        });
      },
      "Sponsor added.",
    );
  };

  /* =======================================================
     PACKAGE
  ======================================================= */

  const submitPackage = () => {
    if (
      !selectedEventId ||
      !isValidObjectId(selectedEventId)
    ) {
      setError(
        "Please select a valid event.",
      );
      return;
    }

    const name =
      packageForm.name.trim();

    const price =
      Number(packageForm.price);

    const slots =
      Number(packageForm.slots);

    if (!name) {
      setError(
        "Package name is required.",
      );
      return;
    }

    if (
      !Number.isFinite(price) ||
      price < 0
    ) {
      setError(
        "Package price must be a valid non-negative number.",
      );
      return;
    }

    if (
      !Number.isInteger(slots) ||
      slots < 1
    ) {
      setError(
        "Slots must be at least 1.",
      );
      return;
    }

    run(
      async () => {
        await visionService.addSponsorshipPackage(
          selectedEventId,
          {
            name,
            price,
            slots,
            benefits:
              packageForm.benefits
                .split("\n")
                .map((x) => x.trim())
                .filter(Boolean),
          },
        );

        setPackageForm({
          name: "",
          price: "",
          benefits: "",
          slots: 1,
        });
      },
      "Sponsorship package created.",
    );
  };

  /* =======================================================
     DEAL
  ======================================================= */

  const submitDeal = () => {
    if (
      !selectedEventId ||
      !isValidObjectId(selectedEventId)
    ) {
      setError(
        "Please select a valid event.",
      );
      return;
    }

    if (
      !isValidObjectId(
        dealForm.sponsorId,
      )
    ) {
      setError(
        "Please select a valid sponsor.",
      );
      return;
    }

    if (
      !isValidObjectId(
        dealForm.packageId,
      )
    ) {
      setError(
        "Please select a valid package.",
      );
      return;
    }

    const amount =
      Number(dealForm.amount);

    if (
      !Number.isFinite(amount) ||
      amount < 0
    ) {
      setError(
        "Deal amount must be a valid non-negative number.",
      );
      return;
    }

    run(
      async () => {
        await visionService.addSponsorshipDeal(
          selectedEventId,
          {
            sponsorId:
              dealForm.sponsorId,
            packageId:
              dealForm.packageId,
            amount,
            status:
              dealForm.status,
          },
        );

        setDealForm({
          sponsorId: "",
          packageId: "",
          amount: "",
          status: "proposed",
        });
      },
      "Sponsorship deal created.",
    );
  };

  /* =======================================================
     FINANCE
  ======================================================= */

  const submitFinance = () => {
    const amount =
      Number(financeForm.amount);

    if (!financeForm.category.trim()) {
      setError(
        "Finance category is required.",
      );
      return;
    }

    if (
      !Number.isFinite(amount) ||
      amount < 0
    ) {
      setError(
        "Amount must be a valid non-negative number.",
      );
      return;
    }

    const eventId =
      financeForm.eventId ||
      selectedEventId ||
      "";

    if (
      eventId &&
      !isValidObjectId(eventId)
    ) {
      setError(
        "Invalid event selected for finance transaction.",
      );
      return;
    }

    run(
      async () => {
        await visionService.addFinance({
          type: financeForm.type,
          category:
            financeForm.category.trim(),
          amount,
          description:
            financeForm.description.trim(),
          vendor:
            financeForm.vendor.trim(),
          ...(eventId
            ? { eventId }
            : {}),
        });

        setFinanceForm({
          type: "expense",
          category: "",
          amount: "",
          description: "",
          vendor: "",
          eventId: "",
        });
      },
      "Finance transaction recorded.",
    );
  };

  /* =======================================================
     DEPARTMENT
  ======================================================= */

  const submitDepartment = () => {
    const collegeId =
      getId(
        departmentForm.collegeId,
      );

    const name =
      departmentForm.name.trim();

    if (
      !isValidObjectId(collegeId)
    ) {
      setError(
        "Please select a valid college.",
      );
      return;
    }

    if (!name) {
      setError(
        "Department name is required.",
      );
      return;
    }

    run(
      async () => {
        await visionService.addDepartment(
          collegeId,
          {
            name,
            code:
              departmentForm.code.trim(),
            active: true,
          },
        );

        setDepartmentForm({
          collegeId,
          name: "",
          code: "",
        });

        /*
         * Reload departments immediately.
         */
        const response =
          await visionService.getDepartments(
            collegeId,
          );

        const data =
          unwrap(response, []);

        setDepartments(
          Array.isArray(data)
            ? data
            : [],
        );
      },
      "Department created.",
    );
  };

  /* =======================================================
     TABS
  ======================================================= */

  const tabs = [
    "approvals",
    "teams",
    "sponsors",
    "finance",
  ];

  if (isAdmin) {
    tabs.push(
      "departments",
      "audit",
    );
  }

  return (
    <div className="nx-page pb-14">
      {/* =================================================
          HERO
      ================================================= */}

      <div className="nx-hero mx-auto mb-7 max-w-7xl">
        <div className="relative z-10 px-6 py-8 sm:px-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-black text-cyan-100 backdrop-blur">
                <Sparkles size={14} />
                OPERATIONS COMMAND
              </div>

              <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
                NEXORA Control Room
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-200">
                Approvals, teams, sponsors,
                finance, departments and
                security — one operational
                cockpit.
              </p>

              {isOrganizer && (
                <p className="mt-2 text-xs font-bold text-cyan-200">
                  Organizer mode
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={loadBase}
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-black text-white backdrop-blur hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={
                  busy
                    ? "animate-spin"
                    : ""
                }
              />

              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* =================================================
          MESSAGES
      ================================================= */}

      {(message || error) && (
        <div
          className={`mx-auto mb-5 max-w-7xl rounded-2xl border p-4 text-sm font-bold ${
            error
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {error || message}
        </div>
      )}

      <div className="mx-auto max-w-7xl">
        {/* =================================================
            TABS
        ================================================= */}

        <Card className="mb-5 !p-3">
          <div className="flex flex-wrap gap-2">
            {tabs.map((key) => (
              <button
                type="button"
                key={key}
                onClick={() =>
                  setTab(key)
                }
                className={`rounded-xl px-4 py-2.5 text-sm font-black capitalize transition ${
                  tab === key
                    ? "bg-slate-900 text-white shadow-lg dark:bg-white dark:text-slate-900"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300"
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </Card>

        {/* =================================================
            EVENT SELECTOR
        ================================================= */}

        <Card className="mb-5">
          <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
            <Select
              label="Working event"
              value={selectedEvent}
              onChange={(e) => {
                const value =
                  e.target.value;

                if (
                  !value ||
                  !isValidObjectId(value)
                ) {
                  setSelectedEvent("");
                  return;
                }

                setError("");
                setSelectedEvent(value);
              }}
            >
              <option value="">
                {events.length
                  ? "Select event"
                  : "No events"}
              </option>

              {events.map((event) => {
                const id =
                  getId(event);

                if (
                  !isValidObjectId(id)
                ) {
                  return null;
                }

                return (
                  <option
                    key={id}
                    value={id}
                  >
                    {event.title ||
                      event.name ||
                      "Untitled event"}
                  </option>
                );
              })}
            </Select>

            {selectedEventObj && (
              <div className="rounded-xl bg-indigo-50 px-4 py-3 text-sm font-bold text-indigo-700 dark:bg-indigo-400/10 dark:text-indigo-300">
                Status:{" "}
                {selectedEventObj.status ||
                  "unknown"}{" "}
                ·{" "}
                {selectedEventObj.teamEvent
                  ? "Team event"
                  : "Individual event"}
              </div>
            )}
          </div>

          {eventBusy && (
            <p className="mt-3 text-xs font-bold text-slate-400">
              Loading event operations…
            </p>
          )}
        </Card>

        {/* =================================================
            APPROVALS
        ================================================= */}

        {tab === "approvals" && (
          <div className="grid gap-5 lg:grid-cols-[.9fr_1.1fr]">
            <Card>
              <div className="mb-4 flex items-center gap-3">
                <ClipboardCheck className="text-indigo-600" />

                <div>
                  <h2 className="text-xl font-black">
                    Event approval
                  </h2>

                  <p className="text-xs text-slate-500">
                    Move an event through the
                    operational lifecycle.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <Select
                  label="New status"
                  value={approval.status}
                  onChange={(e) =>
                    setApproval({
                      ...approval,
                      status:
                        e.target.value,
                    })
                  }
                >
                  {[
                    "draft",
                    "pending_approval",
                    "revision",
                    "approved",
                    "registration_open",
                    "live",
                    "completed",
                    "archived",
                    "cancelled",
                  ].map((status) => (
                    <option
                      key={status}
                      value={status}
                    >
                      {status}
                    </option>
                  ))}
                </Select>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-black uppercase tracking-wider text-slate-400">
                    Comment
                  </span>

                  <textarea
                    value={
                      approval.comment
                    }
                    onChange={(e) =>
                      setApproval({
                        ...approval,
                        comment:
                          e.target.value,
                      })
                    }
                    rows="4"
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-white/10 dark:bg-slate-900 dark:text-white"
                    placeholder="Add a review note…"
                  />
                </label>

                <button
                  type="button"
                  disabled={
                    !selectedEventId ||
                    !isValidObjectId(
                      selectedEventId,
                    ) ||
                    busy
                  }
                  onClick={
                    submitApproval
                  }
                  className="nx-btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <CheckCircle2 size={16} />
                  Apply workflow
                </button>
              </div>
            </Card>

            <Card>
              <div className="mb-4 flex items-center gap-3">
                <FileClock className="text-cyan-600" />

                <div>
                  <h2 className="text-xl font-black">
                    Approval timeline
                  </h2>

                  <p className="text-xs text-slate-500">
                    Every transition is
                    persisted for accountability.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {approvalHistory.length ? (
                  approvalHistory.map(
                    (item) => (
                      <div
                        key={item._id}
                        className="rounded-2xl border border-slate-100 p-4 dark:border-white/10"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-black">
                            {item.fromStatus ||
                              "—"}{" "}
                            →{" "}
                            {item.toStatus ||
                              "—"}
                          </span>

                          <span className="text-xs text-slate-400">
                            {item.createdAt
                              ? new Date(
                                  item.createdAt,
                                ).toLocaleString()
                              : "—"}
                          </span>
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                          {item.comment ||
                            "No comment"}
                        </p>

                        <p className="mt-2 text-xs font-bold text-indigo-600">
                          {item.actorId
                            ?.firstName ||
                            "System"}{" "}
                          {item.actorId
                            ?.lastName ||
                            ""}
                        </p>
                      </div>
                    ),
                  )
                ) : (
                  <Empty text="No approval history yet." />
                )}
              </div>
            </Card>
          </div>
        )}

        {/* =================================================
            TEAMS
        ================================================= */}

        {tab === "teams" && (
          <Card>
            <div className="mb-5 flex items-center gap-3">
              <Users className="text-violet-600" />

              <div>
                <h2 className="text-xl font-black">
                  Team management
                </h2>

                <p className="text-xs text-slate-500">
                  Review members and approve
                  pending requests.
                </p>
              </div>
            </div>

            {!selectedEventObj ? (
              <Empty text="Select an event first." />
            ) : !selectedEventObj.teamEvent ? (
              <Empty text="This event is not configured for teams." />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {teams.length ? (
                  teams.map((team) => (
                    <div
                      key={team._id}
                      className="rounded-2xl border border-slate-100 p-4 dark:border-white/10"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-black">
                          {team.name}
                        </h3>

                        <span className="nx-chip bg-violet-50 text-violet-700">
                          {team.status ||
                            "active"}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-slate-500">
                        Leader:{" "}
                        {team.leaderId
                          ?.firstName ||
                          "Unknown"}{" "}
                        {team.leaderId
                          ?.lastName ||
                          ""}
                      </p>

                      <div className="mt-3 space-y-2">
                        {Array.isArray(
                          team.members,
                        ) &&
                          team.members.map(
                            (member) => {
                              const memberId =
                                getId(
                                  member.userId,
                                );

                              return (
                                <div
                                  key={
                                    memberId ||
                                    Math.random()
                                  }
                                  className="flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-white/5"
                                >
                                  <div>
                                    <p className="text-sm font-bold">
                                      {member
                                        .userId
                                        ?.firstName ||
                                        "Member"}{" "}
                                      {member
                                        .userId
                                        ?.lastName ||
                                        ""}
                                    </p>

                                    <p className="text-[11px] text-slate-400">
                                      {member.status ||
                                        "unknown"}
                                    </p>
                                  </div>

                                  {member.status ===
                                    "pending" &&
                                    memberId && (
                                      <div className="flex gap-2">
                                        <button
                                          type="button"
                                          disabled={
                                            busy
                                          }
                                          onClick={() =>
                                            run(
                                              () =>
                                                visionService.decideTeamMember(
                                                  team._id,
                                                  {
                                                    userId:
                                                      memberId,
                                                    status:
                                                      "accepted",
                                                  },
                                                ),
                                              "Member accepted.",
                                            )
                                          }
                                          className="rounded-lg bg-emerald-100 p-2 text-emerald-700 disabled:opacity-50"
                                        >
                                          <CheckCircle2
                                            size={
                                              16
                                            }
                                          />
                                        </button>

                                        <button
                                          type="button"
                                          disabled={
                                            busy
                                          }
                                          onClick={() =>
                                            run(
                                              () =>
                                                visionService.decideTeamMember(
                                                  team._id,
                                                  {
                                                    userId:
                                                      memberId,
                                                    status:
                                                      "rejected",
                                                  },
                                                ),
                                              "Member rejected.",
                                            )
                                          }
                                          className="rounded-lg bg-rose-100 p-2 text-rose-700 disabled:opacity-50"
                                        >
                                          <XCircle
                                            size={
                                              16
                                            }
                                          />
                                        </button>
                                      </div>
                                    )}
                                </div>
                              );
                            },
                          )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="md:col-span-2">
                    <Empty text="No teams for this event yet." />
                  </div>
                )}
              </div>
            )}
          </Card>
        )}

        {/* =================================================
            SPONSORS
        ================================================= */}

        {tab === "sponsors" && (
          <div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
            <Card>
              <div className="mb-4 flex items-center gap-3">
                <Handshake className="text-amber-600" />

                <div>
                  <h2 className="text-xl font-black">
                    Sponsor CRM
                  </h2>

                  <p className="text-xs text-slate-500">
                    Create sponsor records and
                    package commercial inventory.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <Field
                  label="Company"
                  value={
                    sponsorForm.name
                  }
                  onChange={(e) =>
                    setSponsorForm({
                      ...sponsorForm,
                      name: e.target.value,
                    })
                  }
                  placeholder="Acme Technologies"
                />

                <Field
                  label="Contact"
                  value={
                    sponsorForm.contactName
                  }
                  onChange={(e) =>
                    setSponsorForm({
                      ...sponsorForm,
                      contactName:
                        e.target.value,
                    })
                  }
                  placeholder="Contact person"
                />

                <Field
                  label="Email"
                  type="email"
                  value={
                    sponsorForm.email
                  }
                  onChange={(e) =>
                    setSponsorForm({
                      ...sponsorForm,
                      email:
                        e.target.value,
                    })
                  }
                  placeholder="sponsor@example.com"
                />

                <Field
                  label="Phone"
                  value={
                    sponsorForm.phone
                  }
                  onChange={(e) =>
                    setSponsorForm({
                      ...sponsorForm,
                      phone:
                        e.target.value,
                    })
                  }
                />

                <Field
                  label="Industry"
                  value={
                    sponsorForm.industry
                  }
                  onChange={(e) =>
                    setSponsorForm({
                      ...sponsorForm,
                      industry:
                        e.target.value,
                    })
                  }
                />

                <button
                  type="button"
                  onClick={
                    submitSponsor
                  }
                  disabled={
                    !sponsorForm.name.trim() ||
                    busy
                  }
                  className="nx-btn-primary w-full disabled:opacity-50"
                >
                  <Plus size={16} />
                  Add sponsor
                </button>
              </div>
            </Card>

            <Card>
              <h2 className="mb-4 text-xl font-black">
                Sponsors
              </h2>

              <div className="space-y-3">
                {sponsors.length ? (
                  sponsors.map((sponsor) => (
                    <div
                      key={sponsor._id}
                      className="flex items-center justify-between rounded-2xl border border-slate-100 p-4 dark:border-white/10"
                    >
                      <div>
                        <p className="font-black">
                          {sponsor.name}
                        </p>

                        <p className="text-xs text-slate-500">
                          {sponsor.industry ||
                            "General"}{" "}
                          ·{" "}
                          {sponsor.contactName ||
                            "No contact"}
                        </p>
                      </div>

                      <span className="nx-chip bg-amber-50 text-amber-700">
                        {sponsor.status ||
                          "lead"}
                      </span>
                    </div>
                  ))
                ) : (
                  <Empty text="No sponsors yet." />
                )}
              </div>
            </Card>

            <Card className="lg:col-span-2">
              <div className="grid gap-5 lg:grid-cols-2">
                {/* PACKAGE */}
                <div>
                  <h3 className="mb-3 text-lg font-black">
                    Sponsorship package
                  </h3>

                  <div className="space-y-3">
                    <Field
                      label="Package name"
                      value={
                        packageForm.name
                      }
                      onChange={(e) =>
                        setPackageForm({
                          ...packageForm,
                          name: e.target.value,
                        })
                      }
                    />

                    <Field
                      label="Price"
                      type="number"
                      min="0"
                      value={
                        packageForm.price
                      }
                      onChange={(e) =>
                        setPackageForm({
                          ...packageForm,
                          price:
                            e.target.value,
                        })
                      }
                    />

                    <Field
                      label="Slots"
                      type="number"
                      min="1"
                      step="1"
                      value={
                        packageForm.slots
                      }
                      onChange={(e) =>
                        setPackageForm({
                          ...packageForm,
                          slots:
                            e.target.value,
                        })
                      }
                    />

                    <label className="block">
                      <span className="mb-1.5 block text-xs font-black uppercase tracking-wider text-slate-400">
                        Benefits · one per line
                      </span>

                      <textarea
                        rows="4"
                        value={
                          packageForm.benefits
                        }
                        onChange={(e) =>
                          setPackageForm({
                            ...packageForm,
                            benefits:
                              e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 p-3 text-sm dark:border-white/10 dark:bg-slate-900 dark:text-white"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={
                        submitPackage
                      }
                      disabled={
                        !selectedEventId ||
                        !packageForm.name.trim() ||
                        busy
                      }
                      className="nx-btn-primary w-full disabled:opacity-50"
                    >
                      <Plus size={16} />
                      Create package
                    </button>
                  </div>
                </div>

                {/* DEAL */}
                <div>
                  <h3 className="mb-3 text-lg font-black">
                    Deal
                  </h3>

                  <div className="space-y-3">
                    <Select
                      label="Sponsor"
                      value={
                        dealForm.sponsorId
                      }
                      onChange={(e) =>
                        setDealForm({
                          ...dealForm,
                          sponsorId:
                            e.target.value,
                        })
                      }
                    >
                      <option value="">
                        Select sponsor
                      </option>

                      {sponsors.map(
                        (sponsor) => (
                          <option
                            key={
                              sponsor._id
                            }
                            value={
                              sponsor._id
                            }
                          >
                            {sponsor.name}
                          </option>
                        ),
                      )}
                    </Select>

                    <Select
                      label="Package"
                      value={
                        dealForm.packageId
                      }
                      onChange={(e) =>
                        setDealForm({
                          ...dealForm,
                          packageId:
                            e.target.value,
                        })
                      }
                    >
                      <option value="">
                        Select package
                      </option>

                      {packages.map(
                        (pkg) => (
                          <option
                            key={pkg._id}
                            value={pkg._id}
                          >
                            {pkg.name} ·{" "}
                            {money(
                              pkg.price,
                            )}
                          </option>
                        ),
                      )}
                    </Select>

                    <Field
                      label="Amount"
                      type="number"
                      min="0"
                      value={
                        dealForm.amount
                      }
                      onChange={(e) =>
                        setDealForm({
                          ...dealForm,
                          amount:
                            e.target.value,
                        })
                      }
                    />

                    <Select
                      label="Status"
                      value={
                        dealForm.status
                      }
                      onChange={(e) =>
                        setDealForm({
                          ...dealForm,
                          status:
                            e.target.value,
                        })
                      }
                    >
                      {[
                        "proposed",
                        "signed",
                        "paid",
                        "cancelled",
                      ].map(
                        (status) => (
                          <option
                            key={status}
                            value={status}
                          >
                            {status}
                          </option>
                        ),
                      )}
                    </Select>

                    <button
                      type="button"
                      onClick={
                        submitDeal
                      }
                      disabled={
                        !selectedEventId ||
                        !dealForm.sponsorId ||
                        !dealForm.packageId ||
                        busy
                      }
                      className="nx-btn-primary w-full disabled:opacity-50"
                    >
                      <Handshake
                        size={16}
                      />
                      Create deal
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {deals.map((deal) => (
                  <div
                    key={deal._id}
                    className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5"
                  >
                    <div className="flex justify-between gap-3">
                      <b>
                        {deal.sponsorId
                          ?.name ||
                          "Sponsor"}
                      </b>

                      <span className="nx-chip bg-emerald-50 text-emerald-700">
                        {deal.status ||
                          "proposed"}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-slate-500">
                      {deal.packageId
                        ?.name ||
                        "Package"}{" "}
                      ·{" "}
                      {money(
                        deal.amount,
                      )}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* =================================================
            FINANCE
        ================================================= */}

        {tab === "finance" && (
          <div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
            <Card>
              <div className="mb-4 flex items-center gap-3">
                <BadgeIndianRupee className="text-emerald-600" />

                <div>
                  <h2 className="text-xl font-black">
                    Finance ledger
                  </h2>

                  <p className="text-xs text-slate-500">
                    Record budget, expense,
                    revenue, sponsorship and
                    refunds.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <Select
                  label="Type"
                  value={
                    financeForm.type
                  }
                  onChange={(e) =>
                    setFinanceForm({
                      ...financeForm,
                      type: e.target.value,
                    })
                  }
                >
                  {[
                    "budget",
                    "expense",
                    "revenue",
                    "sponsorship",
                    "refund",
                  ].map((type) => (
                    <option
                      key={type}
                      value={type}
                    >
                      {type}
                    </option>
                  ))}
                </Select>

                <Field
                  label="Category"
                  value={
                    financeForm.category
                  }
                  onChange={(e) =>
                    setFinanceForm({
                      ...financeForm,
                      category:
                        e.target.value,
                    })
                  }
                />

                <Field
                  label="Amount"
                  type="number"
                  min="0"
                  value={
                    financeForm.amount
                  }
                  onChange={(e) =>
                    setFinanceForm({
                      ...financeForm,
                      amount:
                        e.target.value,
                    })
                  }
                />

                <Field
                  label="Vendor"
                  value={
                    financeForm.vendor
                  }
                  onChange={(e) =>
                    setFinanceForm({
                      ...financeForm,
                      vendor:
                        e.target.value,
                    })
                  }
                />

                <Field
                  label="Description"
                  value={
                    financeForm.description
                  }
                  onChange={(e) =>
                    setFinanceForm({
                      ...financeForm,
                      description:
                        e.target.value,
                    })
                  }
                />

                <button
                  type="button"
                  onClick={
                    submitFinance
                  }
                  disabled={
                    !financeForm.category.trim() ||
                    !financeForm.amount ||
                    busy
                  }
                  className="nx-btn-primary w-full disabled:opacity-50"
                >
                  <Plus size={16} />
                  Record transaction
                </button>
              </div>
            </Card>

            <Card>
              <div className="grid gap-3 sm:grid-cols-3">
                <Stat
                  label="Revenue"
                  value={money(
                    Number(
                      finance.totals
                        ?.revenue ||
                        0,
                    ) +
                      Number(
                        finance.totals
                          ?.sponsorship ||
                          0,
                      ),
                  )}
                />

                <Stat
                  label="Expenses"
                  value={money(
                    finance.totals
                      ?.expense,
                  )}
                />

                <Stat
                  label="Net"
                  value={money(
                    finance.profit,
                  )}
                />
              </div>

              <div className="mt-5 space-y-2">
                {finance.rows?.map(
                  (row) => (
                    <div
                      key={row._id}
                      className="flex items-center justify-between rounded-xl border border-slate-100 p-3 dark:border-white/10"
                    >
                      <div>
                        <b className="text-sm">
                          {row.category ||
                            "Uncategorized"}
                        </b>

                        <p className="text-xs text-slate-400">
                          {row.type ||
                            "unknown"}{" "}
                          ·{" "}
                          {row.description ||
                            "No description"}
                        </p>
                      </div>

                      <strong>
                        {money(
                          row.amount,
                        )}
                      </strong>
                    </div>
                  ),
                )}

                {!finance.rows?.length && (
                  <Empty text="No finance transactions yet." />
                )}
              </div>
            </Card>
          </div>
        )}

        {/* =================================================
            DEPARTMENTS
        ================================================= */}

        {tab === "departments" && (
          <div className="grid gap-5 lg:grid-cols-[.7fr_1.3fr]">
            <Card>
              <div className="mb-4 flex items-center gap-3">
                <Building2 className="text-blue-600" />

                <div>
                  <h2 className="text-xl font-black">
                    Department management
                  </h2>

                  <p className="text-xs text-slate-500">
                    Connect college → department
                    → event personalization.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <Select
                  label="College"
                  value={
                    departmentForm.collegeId
                  }
                  onChange={(e) =>
                    setDepartmentForm({
                      ...departmentForm,
                      collegeId:
                        e.target.value,
                    })
                  }
                >
                  <option value="">
                    Select college
                  </option>

                  {colleges.map(
                    (college) => (
                      <option
                        key={
                          college._id
                        }
                        value={
                          college._id
                        }
                      >
                        {college.name}
                      </option>
                    ),
                  )}
                </Select>

                <Field
                  label="Department name"
                  value={
                    departmentForm.name
                  }
                  onChange={(e) =>
                    setDepartmentForm({
                      ...departmentForm,
                      name: e.target.value,
                    })
                  }
                  placeholder="Information Technology"
                />

                <Field
                  label="Code"
                  value={
                    departmentForm.code
                  }
                  onChange={(e) =>
                    setDepartmentForm({
                      ...departmentForm,
                      code: e.target.value,
                    })
                  }
                  placeholder="IT"
                />

                <button
                  type="button"
                  onClick={
                    submitDepartment
                  }
                  disabled={
                    !departmentForm.collegeId ||
                    !departmentForm.name.trim() ||
                    busy
                  }
                  className="nx-btn-primary w-full disabled:opacity-50"
                >
                  <Plus size={16} />
                  Add department
                </button>
              </div>
            </Card>

            <Card>
              <h2 className="mb-4 text-xl font-black">
                Departments
              </h2>

              <div className="space-y-2">
                {departments.map(
                  (department) => (
                    <div
                      key={
                        department._id
                      }
                      className="flex items-center justify-between rounded-xl bg-slate-50 p-4 dark:bg-white/5"
                    >
                      <div>
                        <b>
                          {
                            department.name
                          }
                        </b>

                        <p className="text-xs text-slate-400">
                          {department.code ||
                            "No code"}
                        </p>
                      </div>

                      <span className="nx-chip bg-emerald-50 text-emerald-700">
                        Active
                      </span>
                    </div>
                  ),
                )}

                {!departments.length && (
                  <Empty
                    text={
                      departmentForm.collegeId
                        ? "No departments for this college."
                        : "Choose a college to inspect departments."
                    }
                  />
                )}
              </div>
            </Card>
          </div>
        )}

        {/* =================================================
            AUDIT
        ================================================= */}

        {tab === "audit" && (
          <Card>
            <div className="mb-5 flex items-center gap-3">
              <ShieldCheck className="text-rose-600" />

              <div>
                <h2 className="text-xl font-black">
                  Security audit trail
                </h2>

                <p className="text-xs text-slate-500">
                  Immutable operational history
                  exposed to administrators.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {audit.data?.map(
                (item) => (
                  <div
                    key={item._id}
                    className="grid gap-2 rounded-2xl border border-slate-100 p-4 md:grid-cols-[1.3fr_.8fr_.8fr_1fr] dark:border-white/10"
                  >
                    <div>
                      <b className="text-sm">
                        {item.action ||
                          "Unknown action"}
                      </b>

                      <p className="text-xs text-slate-400">
                        {item.entity ||
                          "System"}
                      </p>
                    </div>

                    <div className="text-sm font-bold">
                      {item.actor
                        ?.firstName ||
                        "System"}{" "}
                      {item.actor
                        ?.lastName ||
                        ""}
                    </div>

                    <div className="text-xs text-slate-500">
                      {item.actor?.role ||
                        "system"}
                    </div>

                    <div className="text-xs text-slate-400">
                      {item.createdAt
                        ? new Date(
                            item.createdAt,
                          ).toLocaleString()
                        : "—"}
                    </div>
                  </div>
                ),
              )}

              {!audit.data?.length && (
                <Empty text="No audit records yet." />
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AdminOperationsPage;