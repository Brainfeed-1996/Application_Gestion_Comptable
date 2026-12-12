"use client";

import { useToastContext } from "./toast-provider";
import { ToastPosition, ToastType } from "./toast";

export interface ToastOptions {
  title?: string;
  message?: string;
  description?: string;
  type?: ToastType;
  duration?: number;
  position?: ToastPosition;
}

export interface ToastFn {
  (options: ToastOptions): string;
  success: (message: string, duration?: number) => string;
  error: (message: string, duration?: number) => string;
  warning: (message: string, duration?: number) => string;
  info: (message: string, duration?: number) => string;
  successWithTitle: (title: string, message: string, duration?: number, position?: ToastPosition) => string;
  errorWithTitle: (title: string, message: string, duration?: number, position?: ToastPosition) => string;
  warningWithTitle: (title: string, message: string, duration?: number, position?: ToastPosition) => string;
  infoWithTitle: (title: string, message: string, duration?: number, position?: ToastPosition) => string;
  dismiss: (id: string) => void;
}

export interface UseToastReturn extends ToastFn {
  toast: ToastFn;
}

const typeLabels: Record<ToastType, string> = {
  success: "Success",
  error: "Error",
  warning: "Warning",
  info: "Information",
};

export function useToast(): UseToastReturn {
  const { addToast, removeToast } = useToastContext();

  const success = (message: string, duration?: number): string => {
    return addToast("success", typeLabels.success, message, duration);
  };

  const error = (message: string, duration?: number): string => {
    return addToast("error", typeLabels.error, message, duration);
  };

  const warning = (message: string, duration?: number): string => {
    return addToast("warning", typeLabels.warning, message, duration);
  };

  const info = (message: string, duration?: number): string => {
    return addToast("info", typeLabels.info, message, duration);
  };

  const successWithTitle = (
    title: string,
    message: string,
    duration?: number,
    position?: ToastPosition,
  ): string => {
    return addToast("success", title, message, duration, position);
  };

  const errorWithTitle = (
    title: string,
    message: string,
    duration?: number,
    position?: ToastPosition,
  ): string => {
    return addToast("error", title, message, duration, position);
  };

  const warningWithTitle = (
    title: string,
    message: string,
    duration?: number,
    position?: ToastPosition,
  ): string => {
    return addToast("warning", title, message, duration, position);
  };

  const infoWithTitle = (
    title: string,
    message: string,
    duration?: number,
    position?: ToastPosition,
  ): string => {
    return addToast("info", title, message, duration, position);
  };

  const toastFn = ((options: ToastOptions = {}): string => {
    const type = options.type ?? "info";
    const title = options.title ?? typeLabels[type];
    const message = options.message ?? options.description ?? "";
    return addToast(type, title, message, options.duration, options.position);
  }) as ToastFn;

  toastFn.success = success;
  toastFn.error = error;
  toastFn.warning = warning;
  toastFn.info = info;
  toastFn.successWithTitle = successWithTitle;
  toastFn.errorWithTitle = errorWithTitle;
  toastFn.warningWithTitle = warningWithTitle;
  toastFn.infoWithTitle = infoWithTitle;
  toastFn.dismiss = removeToast;

  return Object.assign(toastFn, {
    toast: toastFn,
    success,
    error,
    warning,
    info,
    successWithTitle,
    errorWithTitle,
    warningWithTitle,
    infoWithTitle,
    dismiss: removeToast,
  });
}
