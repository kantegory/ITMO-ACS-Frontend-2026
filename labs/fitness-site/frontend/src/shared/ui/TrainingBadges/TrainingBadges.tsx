import React from "react";
import { Badge, type BadgeProps } from "../Badge";
import {
  LEVEL_LABEL,
  LEVEL_TONE,
  STATUS_LABEL,
  STATUS_TONE,
  WORKOUT_LABEL,
  WORKOUT_TONE,
} from "./constants";
import type { SkillLevel, StatusType, WorkoutType } from "./types";

export const WorkoutTypeBadge: React.FC<
  { type: WorkoutType } & Omit<BadgeProps, "children" | "tone">
> = ({ type, ...rest }) => (
  <Badge tone={WORKOUT_TONE[type]} {...rest}>
    {WORKOUT_LABEL[type]}
  </Badge>
);

export const SkillLevelBadge: React.FC<
  { level: SkillLevel } & Omit<BadgeProps, "children" | "tone">
> = ({ level, ...rest }) => (
  <Badge tone={LEVEL_TONE[level]} {...rest}>
    {LEVEL_LABEL[level]}
  </Badge>
);

export const StatusBadge: React.FC<
  { status: StatusType } & Omit<BadgeProps, "children" | "tone">
> = ({ status, ...rest }) => (
  <Badge tone={STATUS_TONE[status]} dot {...rest}>
    {STATUS_LABEL[status]}
  </Badge>
);
