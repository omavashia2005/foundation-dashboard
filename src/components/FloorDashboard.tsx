"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  IconArrowRightShort,
  IconChevron,
  IconClockArrow,
  IconInProgress,
  IconPerson,
  IconQuestion,
  IconRefresh,
} from "@pierre/icons";
import {
  getJobForMachine,
  getPersonStatus,
  getQueuedJobsForMachine,
  useFloorState,
  type Machine,
} from "@/lib/floor-data";
import { FoundationMark } from "./FoundationMark";
import { JobTag, PersonTag } from "./EntityTokens";

export function FloorDashboard() {
  const {
    state,
    blockedMachines,
    availablePeople,
    unavailablePeople,
    isDirty,
    dispatchHelper,
    cancelDispatch,
    resetFloor,
  } = useFloorState();

  const hasBlockers = blockedMachines.length > 0;
  const primaryHelper = availablePeople[0];
  const queuedJobs = state.jobs.filter((j) => j.status === "Queued");

  const [teamOpen, setTeamOpen] = useState<boolean>(false);
  const [upNextOpen, setUpNextOpen] = useState<boolean>(false);
  const [openWhyIds, setOpenWhyIds] = useState<Record<string, boolean>>({});
  const [readyDispatchIds, setReadyDispatchIds] = useState<
    Record<string, boolean>
  >({});
  const [openMachineIds, setOpenMachineIds] = useState<Record<string, boolean>>(
    {}
  );
  const [cachedBlockers, setCachedBlockers] =
    useState<Machine[]>(blockedMachines);
  const [cachedHelperName, setCachedHelperName] = useState<string | null>(
    primaryHelper?.name ?? null
  );
  const dispatchTimersRef = useRef<
    Record<string, ReturnType<typeof setTimeout>>
  >({});

  useEffect(() => {
    if (blockedMachines.length > 0) {
      setCachedBlockers(blockedMachines);
    }
  }, [blockedMachines]);

  useEffect(() => {
    if (primaryHelper?.name) {
      setCachedHelperName(primaryHelper.name);
    }
  }, [primaryHelper?.name]);

  useEffect(() => {
    const timers = dispatchTimersRef.current;
    return () => {
      Object.values(timers).forEach(clearTimeout);
    };
  }, []);

  const clearDispatchTimer = (machineId: string) => {
    const existing = dispatchTimersRef.current[machineId];
    if (existing) {
      clearTimeout(existing);
      delete dispatchTimersRef.current[machineId];
    }
  };

  const toggleWhy = (machineId: string) => {
    const currentlyOpen = Boolean(openWhyIds[machineId]);
    clearDispatchTimer(machineId);

    if (currentlyOpen) {
      setOpenWhyIds((prev) => ({ ...prev, [machineId]: false }));
      setReadyDispatchIds((prev) => ({ ...prev, [machineId]: false }));
    } else {
      setOpenWhyIds((prev) => ({ ...prev, [machineId]: true }));
      setReadyDispatchIds((prev) => ({ ...prev, [machineId]: false }));
      dispatchTimersRef.current[machineId] = setTimeout(() => {
        setReadyDispatchIds((prev) => ({ ...prev, [machineId]: true }));
        delete dispatchTimersRef.current[machineId];
      }, 1000);
    }
  };

  const toggleMachine = (machineId: string) => {
    setOpenMachineIds((prev) => ({ ...prev, [machineId]: !prev[machineId] }));
  };

  const handleDispatch = (helperName: string, machineId: string) => {
    clearDispatchTimer(machineId);
    dispatchHelper(helperName, machineId);
  };

  const handleReset = () => {
    Object.keys(dispatchTimersRef.current).forEach(clearDispatchTimer);
    resetFloor();
    setOpenWhyIds({});
    setReadyDispatchIds({});
    setOpenMachineIds({});
  };

  return (
    <div className="fn-shell min-h-screen bg-[#f8f7f3] pb-16" data-app-ready>
      {/* Foundation top bar */}
      <header className="bg-[#bfa75e] text-white">
        <div className="mx-auto flex h-[54px] max-w-[680px] items-center justify-between gap-4 px-6 sm:px-8">
          <div className="flex items-center gap-2.5">
            <FoundationMark size={18} color="#ffffff" />
            <span className="text-[14px] font-semibold tracking-[0.12em] text-white">
              FOUNDATION
            </span>
            <span className="text-[12px] font-medium tracking-[0.06em] text-white/70">
              FLOOR
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isDirty && (
              <button
                type="button"
                onClick={handleReset}
                className="fn-press inline-flex h-8 items-center gap-1.5 rounded-md bg-white/18 px-3 text-[14px] font-medium text-white hover:bg-white/28"
              >
                <IconRefresh size={14} />
                Reset
              </button>
            )}
            <span
              data-ui-number
              className="fn-num inline-flex h-8 items-center rounded-md bg-white/18 px-3 text-[14px] font-semibold text-white"
            >
              {state.asOf}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-[680px] flex-col px-6 pt-8 sm:px-8">
        {/* 1. EPHEMERAL BLOCKER — Smoothly collapses height + fades out when dispatched */}
        <div
          className="fn-blocker-slot"
          data-open={hasBlockers ? "true" : "false"}
          aria-hidden={!hasBlockers}
        >
          <div className="fn-disclosure-inner">
            <section
              aria-label="Blocked"
              className={`fn-blocker-body flex flex-wrap items-start justify-center gap-4 pb-6 ${
                hasBlockers ? "" : "pointer-events-none"
              }`}
            >
              {(hasBlockers ? blockedMachines : cachedBlockers).map(
                (machine) => {
                  const showWhy = Boolean(openWhyIds[machine.id]);
                  const showSend =
                    showWhy && Boolean(readyDispatchIds[machine.id]);
                  const helperLabel = primaryHelper?.name ?? cachedHelperName;
                  return (
                    <div
                      key={machine.id}
                      role={hasBlockers ? "alert" : undefined}
                      className="flex flex-col items-center"
                    >
                      <div
                        data-ui-container
                        className="flex w-[280px] max-w-full flex-col rounded-[12px] bg-[#c83e21] px-4 py-3 text-white shadow-[0_2px_8px_rgba(200,62,33,0.18)]"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="fn-num inline-flex items-center rounded-[6px] bg-white/18 px-2.5 py-1 text-[16px] leading-none font-semibold text-white">
                            {machine.name}
                          </span>
                          <button
                            type="button"
                            tabIndex={hasBlockers ? 0 : -1}
                            onClick={() => toggleWhy(machine.id)}
                            aria-expanded={showWhy}
                            aria-label={`Why ${machine.name} is blocked`}
                            className={`fn-press inline-flex h-8 items-center justify-center rounded-md px-2.5 ${
                              showWhy
                                ? "bg-white/25 text-white"
                                : "text-white/80 hover:bg-white/15 hover:text-white"
                            }`}
                          >
                            <IconQuestion size={16} />
                          </button>
                        </div>

                        <div
                          className="fn-disclosure"
                          data-open={showWhy ? "true" : "false"}
                          aria-hidden={!showWhy}
                        >
                          <div className="fn-disclosure-inner">
                            <div className="fn-disclosure-content flex flex-col gap-2.5 pt-2.5">
                              <p className="text-[14px] leading-[1.45] text-white/95">
                                {machine.note}
                              </p>
                              {(() => {
                                const activeJob = getJobForMachine(
                                  state,
                                  machine
                                );
                                const machineQueued = getQueuedJobsForMachine(
                                  state,
                                  machine.id
                                );
                                const affected = [
                                  ...(activeJob ? [activeJob] : []),
                                  ...machineQueued,
                                ];
                                if (affected.length === 0) return null;
                                return (
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {affected.map((ticket) => (
                                      <span
                                        key={ticket.id}
                                        className="inline-flex items-center rounded-[5px] bg-white/16 px-2 py-1 text-[12px] leading-none font-semibold text-white ring-1 ring-inset ring-white/20"
                                      >
                                        {ticket.name}
                                      </span>
                                    ))}
                                  </div>
                                );
                              })()}
                            </div>
                          </div>
                        </div>
                      </div>

                      {helperLabel && (
                        <div
                          className="fn-disclosure"
                          data-open={showSend ? "true" : "false"}
                          aria-hidden={!hasBlockers || !showSend}
                        >
                          <div className="fn-disclosure-inner">
                            <div
                              className={`fn-disclosure-action pt-2.5 ${
                                hasBlockers && showSend
                                  ? ""
                                  : "pointer-events-none"
                              }`}
                              data-ui-actions
                            >
                              <button
                                type="button"
                                tabIndex={hasBlockers && showSend ? 0 : -1}
                                onClick={() =>
                                  handleDispatch(helperLabel, machine.id)
                                }
                                className="fn-press inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-[8px] bg-[#bfa75e] px-5 text-[14px] font-semibold text-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] hover:bg-[#b2994f]"
                              >
                                Send {helperLabel}
                                <IconArrowRightShort size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }
              )}
            </section>
          </div>
        </div>

        <div className="flex flex-col gap-4">
        {/* 2. MACHINES — Always visible, non-collapsible */}
        <section
          aria-label="Machines"
          className="overflow-hidden rounded-[12px] border border-[#e7e5df] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
        >
          <div className="flex items-center gap-2.5 px-5 py-3.5">
            <IconInProgress size={16} color="var(--fn-running)" />
            <span className="text-[16px] font-semibold text-[#090909]">
              Machines
            </span>
          </div>

          <div className="divide-y divide-[#eaeaea] border-t border-[#eaeaea]">
            {state.machines.map((machine) => {
              const job = getJobForMachine(state, machine);
              const queued = getQueuedJobsForMachine(state, machine.id);
              const isWaiting = machine.status === "Waiting for help";
              const isTransit = machine.status === "Help on the way";
              const isExpanded = Boolean(openMachineIds[machine.id]);

              return (
                <div
                  key={machine.id}
                  className={`fn-state-surface ${
                    isWaiting
                      ? "bg-[#fdf3f1]"
                      : isTransit
                        ? "bg-[#f1f6fa]"
                        : "bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 px-5 py-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`fn-num fn-state-surface inline-flex shrink-0 items-center rounded-[5px] px-2 py-1 text-[12px] leading-none font-semibold ring-1 ring-inset ${
                          isWaiting
                            ? "bg-[#c83e21] text-white ring-[#c83e21]"
                            : isTransit
                              ? "bg-[#1d5d8c] text-white ring-[#1d5d8c]"
                              : "bg-[#f5f4f3] text-[#090909] ring-[#e6e4e1]"
                        }`}
                      >
                        {machine.name}
                      </span>

                      {!isTransit && (
                        <div className="fn-chip-fade flex min-w-0 items-center gap-2">
                          <span
                            className={`truncate text-[14px] font-medium ${
                              isWaiting ? "text-[#c83e21]" : "text-[#1b7346]"
                            }`}
                          >
                            {machine.status}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {isTransit && (
                        <button
                          type="button"
                          onClick={() => {
                            setOpenWhyIds((prev) => ({
                              ...prev,
                              [machine.id]: false,
                            }));
                            setReadyDispatchIds((prev) => ({
                              ...prev,
                              [machine.id]: false,
                            }));
                            cancelDispatch(machine.id);
                          }}
                          className="fn-press fn-press-ghost fn-chip-fade inline-flex h-8 items-center rounded-md px-2.5 text-[14px] font-medium text-[#63615e]"
                        >
                          Undo
                        </button>
                      )}

                      {job && (
                        <span
                          data-ui-number
                          className={`fn-num text-[14px] font-semibold ${
                            isWaiting ? "text-[#c83e21]" : "text-[#090909]"
                          }`}
                        >
                          {job.completed}
                          <span className="font-normal text-[#7f7f80]">
                            /{job.quantity}
                          </span>
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => toggleMachine(machine.id)}
                        aria-expanded={isExpanded}
                        aria-label={`Show operator for ${machine.name}`}
                        className={`fn-press inline-flex h-8 items-center justify-center rounded-md px-2.5 ${
                          isWaiting
                            ? "text-[#c83e21] hover:bg-[#f3cbc2]/50"
                            : "text-[#7f7f80] hover:bg-[#f5f4f3] hover:text-[#090909]"
                        }`}
                      >
                        <span
                          className="inline-flex transition-transform duration-150"
                          style={{
                            transform: isExpanded
                              ? "rotate(180deg)"
                              : "rotate(0deg)",
                          }}
                        >
                          <IconChevron size={16} />
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Graceful expansion: who's working on it + what they're doing */}
                  <div
                    className="fn-disclosure"
                    data-open={isExpanded ? "true" : "false"}
                    aria-hidden={!isExpanded}
                  >
                    <div className="fn-disclosure-inner">
                      <div className="fn-disclosure-content flex flex-col gap-2 px-5 pt-0.5 pb-4">
                        <div className="flex flex-wrap items-center justify-between gap-3 text-[14px] text-[#63615e]">
                          <div className="flex flex-wrap items-center gap-2">
                            <PersonTag
                              name={machine.operator}
                              status={getPersonStatus(state, machine.operator)}
                            />
                            <span>is working on</span>
                            {job && <JobTag name={job.name} />}
                          </div>

                          {queued.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#63615e]">
                              <span>Up next:</span>
                              {queued.map((nextJob) => (
                                <JobTag key={nextJob.id} name={nextJob.name} />
                              ))}
                            </div>
                          )}
                        </div>

                        {isTransit && machine.helper && (
                          <div className="flex flex-wrap items-center gap-2 text-[14px] text-[#63615e]">
                            <PersonTag name={machine.helper} status="helping" />
                            <span>is</span>
                            <span className="inline-flex items-center rounded-[5px] bg-white px-2 py-1 text-[12px] leading-none font-semibold text-[#1d5d8c] ring-1 ring-inset ring-[#c5dced]">
                              Fetching cutting tool
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {/* Up Next sub-section inside Machines — togglable, closed by default */}
          {queuedJobs.length > 0 && (
            <div className="border-t border-[#eaeaea] bg-[#faf9f6]">
              <button
                type="button"
                onClick={() => setUpNextOpen((v) => !v)}
                aria-expanded={upNextOpen}
                className="fn-press flex w-full items-center justify-between gap-3 px-5 py-3 text-left"
              >
                <div className="flex items-center gap-2">
                  <IconClockArrow size={14} color="var(--fn-ink-subtle)" />
                  <span className="text-[14px] font-semibold text-[#63615e]">
                    Up Next
                  </span>
                </div>

                <span
                  className="inline-flex text-[#7f7f80] transition-transform duration-150"
                  style={{
                    transform: upNextOpen ? "rotate(180deg)" : "rotate(0deg)",
                  }}
                >
                  <IconChevron size={16} />
                </span>
              </button>

              <div
                className="fn-disclosure"
                data-open={upNextOpen ? "true" : "false"}
                aria-hidden={!upNextOpen}
              >
                <div className="fn-disclosure-inner">
                  <div className="fn-disclosure-content divide-y divide-[#eaeaea] border-t border-[#eaeaea]">
                    {queuedJobs.map((queuedJob) => {
                      const targetMachine = state.machines.find(
                        (m) => m.id === queuedJob.queuedForMachineId
                      );
                      const afterJob = state.jobs.find(
                        (j) => j.id === queuedJob.afterJobId
                      );

                      return (
                        <div
                          key={queuedJob.id}
                          className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
                        >
                          <div className="flex flex-wrap items-center gap-2.5">
                            {targetMachine && (
                              <span className="fn-num inline-flex items-center rounded-[5px] bg-[#f5f4f3] px-2 py-1 text-[12px] leading-none font-semibold text-[#090909] ring-1 ring-inset ring-[#e6e4e1]">
                                {targetMachine.name}
                              </span>
                            )}
                            <JobTag name={queuedJob.name} />
                            {afterJob && (
                              <span className="text-[12px] text-[#63615e]">
                                after {afterJob.name}
                              </span>
                            )}
                          </div>

                          <div className="fn-num flex items-center gap-3 text-[12px] text-[#63615e]">
                            <span
                              data-ui-number
                              className="font-semibold text-[#090909]"
                            >
                              {queuedJob.quantity} pcs
                            </span>
                            <span>{queuedJob.due}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 3. TEAM — Default closed. Min info: names + availability (Available first & separated) */}
        <section
          aria-label="Team"
          className="overflow-hidden rounded-[12px] border border-[#e7e5df] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
        >
          <button
            type="button"
            onClick={() => setTeamOpen((v) => !v)}
            aria-expanded={teamOpen}
            className="fn-press flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
          >
            <div className="flex items-center gap-2.5">
              <IconPerson size={16} color="var(--fn-ink-subtle)" />
              <span className="text-[16px] font-semibold text-[#090909]">
                Team
              </span>
            </div>

            <span
              className="inline-flex text-[#7f7f80] transition-transform duration-150"
              style={{
                transform: teamOpen ? "rotate(180deg)" : "rotate(0deg)",
              }}
            >
              <IconChevron size={16} />
            </span>
          </button>

          <div
            className="fn-disclosure"
            data-open={teamOpen ? "true" : "false"}
            aria-hidden={!teamOpen}
          >
            <div className="fn-disclosure-inner">
              <div className="fn-disclosure-content flex flex-col gap-3 border-t border-[#eaeaea] bg-[#faf9f6] p-4">
                {availablePeople.length > 0 && (
                  <div className="divide-y divide-[#cde6d8] overflow-hidden rounded-[10px] border border-[#b5dcc7] bg-[#eef7f2]">
                    {availablePeople.map((person) => (
                      <div
                        key={person.name}
                        className="flex items-center justify-between gap-3 px-4 py-3"
                      >
                        <PersonTag name={person.name} status="available" />
                        <span className="text-[12px] font-semibold text-[#1b7346]">
                          Available
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="divide-y divide-[#eaeaea] overflow-hidden rounded-[10px] border border-[#e7e5df] bg-white">
                  {unavailablePeople.map((person) => (
                    <div
                      key={person.name}
                      className="flex items-center justify-between gap-3 px-4 py-3"
                    >
                      <PersonTag name={person.name} status={person.status} />
                      <span className="text-[12px] font-medium text-[#7f7f80]">
                        {person.status === "helping"
                          ? "Helping"
                          : "Unavailable"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
        </div>
      </main>
    </div>
  );
}
