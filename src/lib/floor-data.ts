"use client";

import { useCallback, useState } from "react";
import rawSampleData from "../../sample-data.json";

export type MachineStatus = "Waiting for help" | "Help on the way" | "Running";

export interface Machine {
  id: string;
  name: string;
  bay: string;
  status: MachineStatus;
  jobId: string;
  operator: string;
  helper?: string;
  note: string;
  blockedSince?: string;
}

export type JobStatus =
  | "Waiting for tool"
  | "Tool on the way"
  | "In progress"
  | "Queued";

export interface Job {
  id: string;
  name: string;
  completed: number;
  quantity: number;
  status: JobStatus;
  due: string;
  queuedForMachineId?: string;
  afterJobId?: string;
}

export interface Person {
  name: string;
  activity: string;
  status: "busy" | "available" | "helping";
  machineId?: string;
}

export interface FloorState {
  facility: string;
  asOf: string;
  machines: Machine[];
  jobs: Job[];
  people: Person[];
}

export interface FloorController {
  state: FloorState;
  availablePeople: Person[];
  unavailablePeople: Person[];
  blockedMachines: Machine[];
  isDirty: boolean;
  dispatchHelper: (helperName: string, machineId: string) => void;
  cancelDispatch: (machineId: string) => void;
  resetFloor: () => void;
}

function createInitialState(): FloorState {
  const machines: Machine[] = rawSampleData.machines.map((m, idx) => ({
    id: m.id,
    name: m.name,
    bay: `0${idx + 1}`,
    status: m.status as MachineStatus,
    jobId: m.jobId,
    operator: m.operator,
    note: m.note,
    blockedSince: m.status === "Waiting for help" ? "13:48" : undefined,
  }));

  const jobs: Job[] = rawSampleData.jobs.map((j) => ({
    id: j.id,
    name: j.name,
    completed: j.completed,
    quantity: j.quantity,
    status: j.status as JobStatus,
    due: j.due,
    queuedForMachineId:
      "queuedForMachineId" in j ? j.queuedForMachineId : undefined,
    afterJobId: "afterJobId" in j ? j.afterJobId : undefined,
  }));

  const people: Person[] = rawSampleData.people.map((p) => {
    const isAvailable = p.activity.toLowerCase().includes("available");
    const machineMatch = p.activity.match(/Machine ([A-Z])/);
    return {
      name: p.name,
      activity: p.activity,
      status: isAvailable ? "available" : "busy",
      machineId: machineMatch ? machineMatch[1] : undefined,
    };
  });

  return {
    facility: rawSampleData.facility,
    asOf: rawSampleData.asOf,
    machines,
    jobs,
    people,
  };
}

export function useFloorState(): FloorController {
  const [state, setState] = useState<FloorState>(() => createInitialState());

  const dispatchHelper = useCallback((helperName: string, machineId: string) => {
    setState((prev) => {
      const targetMachine = prev.machines.find((m) => m.id === machineId);
      if (!targetMachine || targetMachine.status !== "Waiting for help") {
        return prev;
      }

      return {
        ...prev,
        machines: prev.machines.map((m) =>
          m.id === machineId
            ? {
                ...m,
                status: "Help on the way",
                helper: helperName,
                note: `${helperName} is fetching the cutting tool from the tool cabinet for ${m.operator}.`,
              }
            : m
        ),
        jobs: prev.jobs.map((j) =>
          j.id === targetMachine.jobId
            ? { ...j, status: "Tool on the way" }
            : j
        ),
        people: prev.people.map((p) =>
          p.name === helperName
            ? {
                ...p,
                activity: `Fetching tool for ${targetMachine.name}`,
                status: "helping",
                machineId,
              }
            : p
        ),
      };
    });
  }, []);

  const cancelDispatch = useCallback((machineId: string) => {
    setState((prev) => {
      const initial = createInitialState();
      const origMachine = initial.machines.find((m) => m.id === machineId);
      const currMachine = prev.machines.find((m) => m.id === machineId);
      if (!origMachine || !currMachine) return prev;

      const helperName = currMachine.helper;
      return {
        ...prev,
        machines: prev.machines.map((m) =>
          m.id === machineId ? origMachine : m
        ),
        jobs: prev.jobs.map((j) => {
          const origJob = initial.jobs.find((oj) => oj.id === j.id);
          return j.id === origMachine.jobId && origJob ? origJob : j;
        }),
        people: prev.people.map((p) =>
          p.name === helperName
            ? {
                ...p,
                activity: "Available to help",
                status: "available",
                machineId: undefined,
              }
            : p
        ),
      };
    });
  }, []);

  const resetFloor = useCallback(() => {
    setState(createInitialState());
  }, []);

  const availablePeople = state.people.filter((p) => p.status === "available");
  const unavailablePeople = state.people.filter(
    (p) => p.status !== "available"
  );
  const blockedMachines = state.machines.filter(
    (m) => m.status === "Waiting for help"
  );

  const isDirty = state.machines.some((m) => {
    const orig = rawSampleData.machines.find((om) => om.id === m.id);
    return orig && orig.status !== m.status;
  });

  return {
    state,
    availablePeople,
    unavailablePeople,
    blockedMachines,
    isDirty,
    dispatchHelper,
    cancelDispatch,
    resetFloor,
  };
}

export function getJobForMachine(state: FloorState, machine: Machine) {
  return state.jobs.find((j) => j.id === machine.jobId);
}

export function getQueuedJobsForMachine(state: FloorState, machineId: string) {
  return state.jobs.filter((j) => j.queuedForMachineId === machineId);
}

export function getPersonStatus(
  state: FloorState,
  name: string
): Person["status"] {
  return state.people.find((p) => p.name === name)?.status ?? "busy";
}
