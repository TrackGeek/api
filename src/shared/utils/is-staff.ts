import { UserRole } from "@prisma/generated/enums";

export const isStaff = (role?: string | string[] | null) =>
  role === UserRole.Administrator || role === UserRole.Moderator;
