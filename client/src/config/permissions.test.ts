import { describe, expect, it } from "vitest";
import { permissions } from "./permissions";

describe("Dashboard permissions", () => {
  it("allows all six roles", () => {
    expect(permissions.dashboard).toHaveLength(6);

    expect(permissions.dashboard).toEqual(
      expect.arrayContaining([
        "ADMIN",
        "DOCTOR",
        "RECEPTIONIST",
        "PHARMACIST",
        "LAB_TECHNICIAN",
        "CASHIER",
      ]),
    );
  });
});

describe("User management permissions", () => {
  it("allows ADMIN", () => {
    expect(permissions.users).toContain("ADMIN");
  });

  it.each([
    "DOCTOR",
    "RECEPTIONIST",
    "PHARMACIST",
    "LAB_TECHNICIAN",
    "CASHIER",
  ])("denies %s", (role) => {
    expect(permissions.users).not.toContain(role);
  });
});

describe("Patient permissions", () => {
  it.each([
    "ADMIN",
    "DOCTOR",
    "RECEPTIONIST",
  ])("allows %s to view patients", (role) => {
    expect(permissions.patients).toContain(role);
  });

  it.each([
    "PHARMACIST",
    "LAB_TECHNICIAN",
    "CASHIER",
  ])("denies %s from viewing patients", (role) => {
    expect(permissions.patients).not.toContain(role);
  });

  it("allows ADMIN to create patients", () => {
    expect(permissions.patientCreate).toContain("ADMIN");
  });

  it("allows RECEPTIONIST to create patients", () => {
    expect(permissions.patientCreate).toContain("RECEPTIONIST");
  });

  it("denies DOCTOR from creating patients", () => {
    expect(permissions.patientCreate).not.toContain("DOCTOR");
  });

  it("allows ADMIN to update patients", () => {
    expect(permissions.patientEdit).toContain("ADMIN");
  });

  it("allows RECEPTIONIST to update patients", () => {
    expect(permissions.patientEdit).toContain("RECEPTIONIST");
  });

  it("denies DOCTOR from updating patients", () => {
    expect(permissions.patientEdit).not.toContain("DOCTOR");
  });

  it("only allows ADMIN to delete patients", () => {
    expect(permissions.patientDelete).toEqual(["ADMIN"]);
  });
});

describe("Administration permissions", () => {
  it("only allows ADMIN to access reports", () => {
    expect(permissions.reports).toEqual(["ADMIN"]);
  });

  it("only allows ADMIN to access settings", () => {
    expect(permissions.settings).toEqual(["ADMIN"]);
  });
});
