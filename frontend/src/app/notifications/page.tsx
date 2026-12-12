"use client";

import { useCallback, useState } from "react";
import { useNotifications } from "@/hooks/use-notifications";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import NotificationList from "@/components/notifications/notification-list";
import type { Notification } from "@/types/notification";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type FilterType = "all" | "read" | "unread";

export default function NotificationsPage() {
  const { fetchAll, markAsRead, remove } = useNotifications();
  const [filter, setFilter] = useState<FilterType>("all");
  const [selectedNotification, setSelectedNotification] =
    useState<Notification | null>(null);
  const [isMarkingAll, setIsMarkingAll] = useState(false);

  const handleMarkAllAsRead = useCallback(async () => {
    setIsMarkingAll(true);
    try {
      const unread = await fetchAll({ is_read: false, limit: 100 });
      if (unread) {
        await Promise.all(unread.map((n) => markAsRead(n.id)));
      }
    } finally {
      setIsMarkingAll(false);
    }
  }, [fetchAll, markAsRead]);

  const handleNotificationClick = useCallback((notification: Notification) => {
    setSelectedNotification(notification);
  }, []);

  const handleCloseDetails = useCallback(() => {
    setSelectedNotification(null);
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">Notifications</h1>
            <p className="mt-1 text-sm text-slate-500">
              Consultez et gérez toutes vos notifications
            </p>
          </div>
          <Button
            variant="outline"
            onClick={handleMarkAllAsRead}
            disabled={isMarkingAll}
          >
            {isMarkingAll ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                En cours...
              </span>
            ) : (
              "Tout marquer comme lu"
            )}
          </Button>
        </div>

        <div className="flex gap-3 rounded-2xl border border-[#C9973F]/50 bg-[#0E7A5F]/5 p-4 sm:p-5" role="note">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C9973F]/20 text-[#8a6a2b]" aria-hidden="true">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 16v-4" /><path strokeLinecap="round" d="M12 8h.01" /></svg>
          </span>
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-foreground">À quoi sert cette page ?</p>
            <p className="text-sm leading-relaxed text-slate-600">
              Toutes vos alertes au même endroit : cliquez sur une notification pour lire son détail, filtrez par « Toutes », « Non lues » ou « Lues », et marquez-les comme lues ou supprimez-les au fil de l&apos;eau.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              <strong className="font-semibold text-primary">Action conseillée :</strong> commencez par le filtre « Non lues », puis utilisez « Tout marquer comme lu » une fois la page parcourue.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter("all")}
            aria-pressed={filter === "all"}
            className={`rounded-full px-4 py-1.5 text-sm font-medium shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2 ${
              filter === "all"
                ? "bg-primary text-white"
                : "border border-border bg-white text-slate-700 hover:border-primary/30 hover:bg-primary/10 hover:text-primary"
            }`}
          >
            Toutes
          </button>
          <button
            onClick={() => setFilter("unread")}
            aria-pressed={filter === "unread"}
            className={`rounded-full px-4 py-1.5 text-sm font-medium shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2 ${
              filter === "unread"
                ? "bg-primary text-white"
                : "border border-border bg-white text-slate-700 hover:border-primary/30 hover:bg-primary/10 hover:text-primary"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <span className={`h-1.5 w-1.5 rounded-full ${filter === "unread" ? "bg-white" : "bg-primary"}`} aria-hidden="true" />
              Non lues
            </span>
          </button>
          <button
            onClick={() => setFilter("read")}
            aria-pressed={filter === "read"}
            className={`rounded-full px-4 py-1.5 text-sm font-medium shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2 ${
              filter === "read"
                ? "bg-primary text-white"
                : "border border-border bg-white text-slate-700 hover:border-primary/30 hover:bg-primary/10 hover:text-primary"
            }`}
          >
            Lues
          </button>
        </div>

        <NotificationList
          filter={filter}
          onNotificationClick={handleNotificationClick}
        />

        {selectedNotification && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <div className="relative w-full max-w-lg rounded-2xl border border-border bg-white p-6 shadow-xl">
              <button
                onClick={handleCloseDetails}
                className="absolute right-4 top-4 rounded-full p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/40"
                aria-label="Fermer"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <div className="mb-4 flex items-start gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-base font-bold ${
                    selectedNotification.type === "info" && "border-primary/30 bg-primary/10 text-primary"
                  }${selectedNotification.type === "warning" && "border-amber-200/80 bg-amber-50 text-amber-700"}${
                    selectedNotification.type === "error" && "border-rose-200/80 bg-rose-50 text-rose-700"
                  }${selectedNotification.type === "success" && "border-emerald-200/80 bg-emerald-50 text-emerald-700"}`}
                  aria-hidden="true"
                >
                  {selectedNotification.type === "info" && "i"}
                  {selectedNotification.type === "warning" && "!"}
                  {selectedNotification.type === "error" && "×"}
                  {selectedNotification.type === "success" && "✓"}
                </span>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-slate-900">
                    {selectedNotification.title}
                  </h3>
                  <Badge className="mt-1">
                    {selectedNotification.type === "info" && "Info"}
                    {selectedNotification.type === "warning" && "Attention"}
                    {selectedNotification.type === "error" && "Erreur"}
                    {selectedNotification.type === "success" && "Succès"}
                  </Badge>
                </div>
              </div>

              <div className="space-y-4">
                {selectedNotification.message && (
                  <div>
                    <p className="text-sm font-medium text-slate-500">Message</p>
                    <p className="mt-1 text-sm text-slate-700">
                      {selectedNotification.message}
                    </p>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-slate-500">Date</p>
                    <p className="mt-1 tabular-nums text-slate-900">
                      {new Date(selectedNotification.created_at).toLocaleString("fr-FR")}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Statut</p>
                    <p className="mt-1">
                      {selectedNotification.is_read ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" aria-hidden="true" />Lu
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                          <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />Non lu
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={handleCloseDetails}
                >
                  Fermer
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    remove(selectedNotification.id);
                    handleCloseDetails();
                  }}
                >
                  Supprimer
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}