import { UserRole } from "./database.types";

export interface RouteConfig {
  name: string;
  title: string;
  icon: string;
  roles: UserRole[];
}

export type AuthStackParamList = {
  login: undefined;
  register: undefined;
  "forgot-password": undefined;
};

export type MemberTabParamList = {
  home: undefined;
  history: undefined;
  payments: undefined;
  "collector-map": undefined;
  profile: undefined;
};

export type CollectorTabParamList = {
  home: undefined;
  "add-entry": undefined;
  members: undefined;
  "location-status": undefined;
  profile: undefined;
};

export type AdminTabParamList = {
  dashboard: undefined;
  "members/index": undefined;
  "members/[id]": { id: string };
  "collectors/index": undefined;
  "collectors/[id]": { id: string };
  "milk-entries/index": undefined;
  "milk-entries/[id]": { id: string };
  "settings/pricing": undefined;
  "settings/deductions": undefined;
  reports: undefined;
};
